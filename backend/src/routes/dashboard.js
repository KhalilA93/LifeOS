import { Router } from 'express';
import { ACHIEVEMENTS } from '../game/achievements.js';
import { ATTRIBUTES } from '../game/constants.js';
import { dateInTimeZone } from '../game/dates.js';
import { progressFor } from '../game/progression.js';
import Quest from '../models/Quest.js';
import Skill from '../models/Skill.js';
import UserAchievement from '../models/UserAchievement.js';
import XPTransaction from '../models/XPTransaction.js';
import { serializeAchievement, serializeQuest, serializeUser } from './serialize.js';

const router = Router();
const TWO_DAYS_MS = 48 * 60 * 60 * 1000;

router.get('/', async (req, res) => {
  const { _id: userId, timeZone } = req.user;
  const now = new Date();
  const today = dateInTimeZone(now, timeZone);

  const [skills, dueQuests, recentlyCompleted, activity, unlocks] = await Promise.all([
    Skill.find({ userId }),
    // $lte on a string field also skips quests with no due date (null).
    Quest.find({ userId, status: 'active', dueDate: { $lte: today } }).sort({ dueDate: 1 }),
    // A local day is never more than 48 hours back; narrow to "today" below.
    Quest.find({ userId, status: 'completed', completedAt: { $gte: new Date(now - TWO_DAYS_MS) } }).sort({
      completedAt: -1,
    }),
    XPTransaction.find({ userId }).sort({ createdAt: -1 }).limit(10),
    UserAchievement.find({ userId }).sort({ unlockedAt: -1 }).limit(3),
  ]);

  res.json({
    today,
    user: serializeUser(req.user),
    attributes: ATTRIBUTES.map((name) => ({
      name,
      ...progressFor(skills.find((skill) => skill.name === name)?.totalXp ?? 0),
    })),
    dueQuests: dueQuests.map(serializeQuest),
    completedToday: recentlyCompleted
      .filter((quest) => dateInTimeZone(quest.completedAt, timeZone) === today)
      .map(serializeQuest),
    recentAchievements: unlocks.flatMap((record) => {
      const achievement = ACHIEVEMENTS.find((a) => a.key === record.key);
      return achievement ? [serializeAchievement(achievement)] : [];
    }),
    recentActivity: activity.map((entry) => ({
      id: String(entry._id),
      title: entry.title,
      attribute: entry.attribute ?? null,
      amount: entry.amount,
      createdAt: entry.createdAt,
    })),
  });
});

export default router;
