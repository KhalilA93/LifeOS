import { ipKeyGenerator, rateLimit } from 'express-rate-limit';
import { isProduction } from '../config/index.js';

const MINUTE_MS = 60 * 1000;

// Render traffic arrives through Cloudflare and more than one proxy, so req.ip can
// be a proxy's address. Cloudflare sets this header itself, replacing any sent by
// the client. A host without Cloudflare in front must not trust it.
const clientKey = (req) => ipKeyGenerator(req.get('cf-connecting-ip') || req.ip);

// Counted per client address and kept in memory, so a restart clears them.
// Off outside production, where tests and local work sign up repeatedly.
const limiter = (options) =>
  rateLimit({
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    skip: () => !isProduction,
    keyGenerator: clientKey,
    message: { error: 'Too many attempts. Please try again later.' },
    ...options,
  });

/** Slows password guessing. Successful logins do not count. */
export const loginLimiter = limiter({ windowMs: 15 * MINUTE_MS, limit: 10, skipSuccessfulRequests: true });
export const registerLimiter = limiter({ windowMs: 60 * MINUTE_MS, limit: 10 });
