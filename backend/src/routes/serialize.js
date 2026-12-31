import { dateInTimeZone } from '../game/dates.js';
import { progressFor } from '../game/progression.js';
import { activeStreak } from '../game/streaks.js';

export function serializeUser(user) {
  return {
    id: String(user._id),
    email: user.email,
    username: user.username,
    timeZone: user.timeZone,
    ...progressFor(user.totalXp),
    currentStreak: activeStreak(user, dateInTimeZone(new Date(), user.timeZone)),
    longestStreak: user.longestStreak,
  };
}

export function serializeQuest(quest) {
  const { _id, title, description, difficulty, attribute, xpReward, status, dueDate, recurrence, completedAt } = quest;
  return { id: String(_id), title, description, difficulty, attribute, xpReward, status, dueDate, recurrence, completedAt };
}

export function serializeAchievement({ key, name, description, target, bonusXp }) {
  return { key, name, description, target, bonusXp };
}
