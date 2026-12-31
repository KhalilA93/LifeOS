import { Router } from 'express';
import { XP_BY_DIFFICULTY } from '../game/constants.js';
import { dateInTimeZone } from '../game/dates.js';
import { HttpError } from '../middleware/errors.js';
import { parse, requireObjectId } from '../middleware/validate.js';
import Quest from '../models/Quest.js';
import { completeQuest } from '../services/questCompletion.js';
import { createQuestSchema, questFilterSchema, updateQuestSchema } from './schemas.js';
import { serializeAchievement, serializeQuest, serializeUser } from './serialize.js';

const router = Router();
router.param('id', requireObjectId);

/** A repeating quest needs a date to repeat from; it starts today if none is given. */
function startDate({ recurrence, dueDate }, user) {
  return recurrence !== 'none' && !dueDate ? dateInTimeZone(new Date(), user.timeZone) : dueDate;
}

router.get('/', async (req, res) => {
  const filter = parse(questFilterSchema, req.query);
  const quests = await Quest.find({ ...filter, userId: req.user._id }).sort({ status: 1, createdAt: -1 });
  res.json({ quests: quests.map(serializeQuest) });
});

router.post('/', async (req, res) => {
  const fields = parse(createQuestSchema, req.body);
  const quest = await Quest.create({
    ...fields,
    dueDate: startDate(fields, req.user),
    userId: req.user._id,
    xpReward: XP_BY_DIFFICULTY[fields.difficulty],
  });
  res.status(201).json({ quest: serializeQuest(quest) });
});

router.patch('/:id', async (req, res) => {
  const fields = parse(updateQuestSchema, req.body);
  if (fields.difficulty) fields.xpReward = XP_BY_DIFFICULTY[fields.difficulty];

  const owned = { _id: req.params.id, userId: req.user._id };
  const current = await Quest.findOne(owned);
  if (current) {
    const dueDate = startDate({ recurrence: current.recurrence, dueDate: current.dueDate, ...fields }, req.user);
    if (dueDate !== current.dueDate) fields.dueDate = dueDate;
  }

  const quest = await Quest.findOneAndUpdate({ ...owned, status: 'active' }, fields, {
    returnDocument: 'after',
    runValidators: true,
  });
  if (!quest) {
    throw (await Quest.exists(owned))
      ? new HttpError(409, 'Completed quests cannot be edited')
      : new HttpError(404, 'Quest not found');
  }
  res.json({ quest: serializeQuest(quest) });
});

router.delete('/:id', async (req, res) => {
  const quest = await Quest.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
  if (!quest) throw new HttpError(404, 'Quest not found');
  res.status(204).end();
});

router.post('/:id/complete', async (req, res) => {
  const { quest, user, unlocked, next } = await completeQuest(req.user._id, req.params.id);
  res.json({
    quest: serializeQuest(quest),
    awardedXp: quest.xpReward,
    user: serializeUser(user),
    unlocked: unlocked.map(serializeAchievement),
    nextDueDate: next?.dueDate ?? null,
  });
});

export default router;
