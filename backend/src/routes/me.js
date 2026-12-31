import { Router } from 'express';
import { parse } from '../middleware/validate.js';
import { profileSchema } from './schemas.js';
import { serializeUser } from './serialize.js';

const router = Router();

router.get('/', (req, res) => {
  res.json({ user: serializeUser(req.user) });
});

router.patch('/', async (req, res) => {
  req.user.set(parse(profileSchema, req.body));
  await req.user.save();
  res.json({ user: serializeUser(req.user) });
});

export default router;
