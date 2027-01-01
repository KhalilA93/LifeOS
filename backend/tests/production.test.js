import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';

// None of these requests reach the database.
let app;
let webDir;

beforeAll(async () => {
  webDir = mkdtempSync(join(tmpdir(), 'lifeos-web-'));
  writeFileSync(join(webDir, 'index.html'), '<title>LifeOS test page</title>');
  mkdirSync(join(webDir, 'assets'));
  writeFileSync(join(webDir, 'assets', 'app-abc123.js'), '// built');
  vi.stubEnv('NODE_ENV', 'production');
  vi.stubEnv('WEB_DIR', webDir);
  ({ default: app } = await import('../src/app.js'));
});

afterAll(() => {
  vi.unstubAllEnvs();
  rmSync(webDir, { recursive: true, force: true });
});

describe('production', () => {
  it('answers the health check', async () => {
    await request(app).get('/api/health').expect(200, { status: 'ok' });
  });

  it('serves the web app for page addresses', async () => {
    for (const path of ['/', '/quests']) {
      const res = await request(app).get(path).expect(200);
      expect(res.text).toContain('LifeOS test page');
    }
  });

  it('sends security headers', async () => {
    const res = await request(app).get('/').expect(200);
    expect(res.headers['content-security-policy']).toContain("default-src 'self'");
    expect(res.headers['x-content-type-options']).toBe('nosniff');
  });

  it('caches built assets and does not replace missing ones with the page', async () => {
    const res = await request(app).get('/assets/app-abc123.js').expect(200);
    expect(res.headers['cache-control']).toContain('immutable');
    await request(app).get('/assets/gone.js').expect(404);
  });

  it('keeps unknown API paths as JSON errors', async () => {
    await request(app).get('/api/nope').expect(404, { error: 'Not found' });
  });

  it.each(['login', 'register'])('limits repeated %s attempts per client', async (route) => {
    const attempt = (address) => request(app).post(`/api/auth/${route}`).set('CF-Connecting-IP', address).send({});
    for (let i = 0; i < 10; i += 1) await attempt('203.0.113.1').expect(400);
    await attempt('203.0.113.1').expect(429);
    await attempt('203.0.113.2').expect(400);
  });
});
