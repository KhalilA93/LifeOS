import { rateLimit } from 'express-rate-limit';
import { isProduction } from '../config/index.js';

const MINUTE_MS = 60 * 1000;

// Counted per client address and kept in memory, so a restart clears them.
// Off outside production, where tests and local work sign up repeatedly.
const limiter = (options) =>
  rateLimit({
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    skip: () => !isProduction,
    message: { error: 'Too many attempts. Please try again later.' },
    ...options,
  });

/** Slows password guessing. Successful logins do not count. */
export const loginLimiter = limiter({ windowMs: 15 * MINUTE_MS, limit: 10, skipSuccessfulRequests: true });
export const registerLimiter = limiter({ windowMs: 60 * MINUTE_MS, limit: 10 });
