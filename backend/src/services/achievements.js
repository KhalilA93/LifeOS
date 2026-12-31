import { ACHIEVEMENTS } from '../game/achievements.js';
import { levelFromXp } from '../game/progression.js';
import Skill from '../models/Skill.js';
import UserAchievement from '../models/UserAchievement.js';
import XPTransaction from '../models/XPTransaction.js';

export async function achievementStats(user, session = null) {
  const rewards = { userId: user._id, type: 'quest_completion' };
  // One at a time: a transaction cannot run operations in parallel.
  const questsCompleted = await XPTransaction.countDocuments(rewards).session(session);
  const epicCompleted = await XPTransaction.countDocuments({ ...rewards, difficulty: 'epic' }).session(session);
  const skills = await Skill.find({ userId: user._id }).session(session);

  return {
    questsCompleted,
    epicCompleted,
    level: levelFromXp(user.totalXp),
    bestAttributeLevel: Math.max(1, ...skills.map((skill) => levelFromXp(skill.totalXp))),
    attributesTrained: skills.filter((skill) => skill.totalXp > 0).length,
    longestStreak: user.longestStreak,
  };
}

/** Unlocks everything newly earned and adds bonus XP. Changes `user` but does not save it. */
export async function unlockAchievements(user, session) {
  const records = await UserAchievement.find({ userId: user._id }).session(session);
  const have = new Set(records.map((record) => record.key));
  const stats = await achievementStats(user, session);
  const unlocked = [];

  // Repeats because a bonus can raise the level far enough to unlock another.
  let earned;
  do {
    stats.level = levelFromXp(user.totalXp);
    earned = ACHIEVEMENTS.filter((a) => !have.has(a.key) && a.progress(stats) >= a.target);
    for (const achievement of earned) {
      have.add(achievement.key);
      unlocked.push(achievement);
      user.totalXp += achievement.bonusXp;
    }
  } while (earned.length > 0);

  if (unlocked.length > 0) {
    await UserAchievement.insertMany(
      unlocked.map((a) => ({ userId: user._id, key: a.key })),
      { session },
    );
    await XPTransaction.insertMany(
      unlocked.map((a) => ({ userId: user._id, type: 'achievement_bonus', title: a.name, amount: a.bonusXp })),
      { session },
    );
  }
  return unlocked;
}
