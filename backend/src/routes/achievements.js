import { Router } from 'express';
import { ACHIEVEMENTS } from '../game/achievements.js';
import UserAchievement from '../models/UserAchievement.js';
import { achievementStats } from '../services/achievements.js';
import { serializeAchievement } from './serialize.js';

const router = Router();

router.get('/', async (req, res) => {
  const [records, stats] = await Promise.all([
    UserAchievement.find({ userId: req.user._id }),
    achievementStats(req.user),
  ]);
  res.json({
    achievements: ACHIEVEMENTS.map((achievement) => {
      const record = records.find((r) => r.key === achievement.key);
      return {
        ...serializeAchievement(achievement),
        progress: record ? achievement.target : achievement.progress(stats),
        unlockedAt: record?.unlockedAt ?? null,
      };
    }),
  });
});

export default router;
