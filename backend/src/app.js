import cookieParser from 'cookie-parser';
import express from 'express';
import helmet from 'helmet';
import { join } from 'node:path';
import { isProduction, webDir } from './config/index.js';
import { requireAuth } from './middleware/auth.js';
import { errorHandler, notFound } from './middleware/errors.js';
import achievements from './routes/achievements.js';
import auth from './routes/auth.js';
import dashboard from './routes/dashboard.js';
import me from './routes/me.js';
import quests from './routes/quests.js';

const app = express();
// Security headers, including a content security policy for the web app.
app.use(helmet());
// The host's proxy sits in front, so take the client address from it.
if (isProduction) app.set('trust proxy', 1);
app.use(express.json({ limit: '20kb' }));
app.use(cookieParser());

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
app.use('/api/auth', auth);
app.use('/api/me', requireAuth, me);
app.use('/api/quests', requireAuth, quests);
app.use('/api/dashboard', requireAuth, dashboard);
app.use('/api/achievements', requireAuth, achievements);

// Keeps unknown API paths from falling through to the web app.
app.use('/api', notFound);
if (isProduction) {
  // Asset names change with their content, so browsers can keep them. A missing
  // one is a 404, not the page below.
  app.use('/assets', express.static(join(webDir, 'assets'), { immutable: true, maxAge: '1y' }), notFound);
  app.use(express.static(webDir));
  // Page addresses such as /quests are routed in the browser.
  app.get('/{*path}', (req, res) => res.sendFile('index.html', { root: webDir }));
}
app.use(notFound);
app.use(errorHandler);

export default app;
