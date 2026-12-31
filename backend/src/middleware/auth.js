import jwt from 'jsonwebtoken';
import { isProduction, jwtSecret } from '../config/index.js';
import User from '../models/User.js';
import { HttpError } from './errors.js';

const COOKIE = 'lifeos_token';
const WEEK_MS = 7 * 24 * 60 * 60 * 1000;
const cookieOptions = { httpOnly: true, sameSite: 'lax', secure: isProduction };

export function startSession(res, userId) {
  const token = jwt.sign({ sub: String(userId) }, jwtSecret(), { expiresIn: '7d' });
  res.cookie(COOKIE, token, { ...cookieOptions, maxAge: WEEK_MS });
}

export function endSession(res) {
  res.clearCookie(COOKIE, cookieOptions);
}

export async function requireAuth(req, res, next) {
  let userId;
  try {
    userId = jwt.verify(req.cookies[COOKIE], jwtSecret(), { algorithms: ['HS256'] }).sub;
  } catch {
    throw new HttpError(401, 'Please log in');
  }
  req.user = await User.findById(userId);
  if (!req.user) throw new HttpError(401, 'Please log in');
  next();
}
