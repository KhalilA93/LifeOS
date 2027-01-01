import bcrypt from 'bcryptjs';
import { Router } from 'express';
import mongoose from 'mongoose';
import { ATTRIBUTES } from '../game/constants.js';
import { endSession, startSession } from '../middleware/auth.js';
import { HttpError } from '../middleware/errors.js';
import { loginLimiter, registerLimiter } from '../middleware/rateLimit.js';
import { parse } from '../middleware/validate.js';
import Skill from '../models/Skill.js';
import User from '../models/User.js';
import { loginSchema, registerSchema } from './schemas.js';
import { serializeUser } from './serialize.js';

const router = Router();
// Compared against when no account exists, so both failures take similar time.
const DUMMY_HASH = bcrypt.hashSync('no-such-user', 12);

router.post('/register', registerLimiter, async (req, res) => {
  const { password, ...fields } = parse(registerSchema, req.body);
  const passwordHash = await bcrypt.hash(password, 12);

  let user;
  try {
    user = await mongoose.connection.transaction(async (session) => {
      const [created] = await User.create([{ ...fields, passwordHash }], { session });
      await Skill.insertMany(
        ATTRIBUTES.map((name) => ({ userId: created._id, name })),
        { session },
      );
      return created;
    });
  } catch (err) {
    if (err.code === 11000) throw new HttpError(409, 'An account with that email already exists');
    throw err;
  }

  startSession(res, user._id);
  res.status(201).json({ user: serializeUser(user) });
});

router.post('/login', loginLimiter, async (req, res) => {
  const { email, password } = parse(loginSchema, req.body);
  const user = await User.findOne({ email }).select('+passwordHash');
  const matches = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);
  if (!user || !matches) throw new HttpError(401, 'Incorrect email or password');

  startSession(res, user._id);
  res.json({ user: serializeUser(user) });
});

router.post('/logout', (req, res) => {
  endSession(res);
  res.status(204).end();
});

export default router;
