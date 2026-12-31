import mongoose from 'mongoose';
import { dateInTimeZone } from '../game/dates.js';
import { nextDueDate } from '../game/recurrence.js';
import { advanceStreak } from '../game/streaks.js';
import Quest from '../models/Quest.js';
import Skill from '../models/Skill.js';
import User from '../models/User.js';
import XPTransaction from '../models/XPTransaction.js';
import { HttpError } from '../middleware/errors.js';
import { unlockAchievements } from './achievements.js';

/** Completes a quest and awards its XP. All writes succeed together or not at all. */
export async function completeQuest(userId, questId) {
  return mongoose.connection.transaction(async (session) => {
    const quest = await Quest.findOneAndUpdate(
      { _id: questId, userId, status: 'active' },
      { status: 'completed', completedAt: new Date() },
      { returnDocument: 'after', session },
    );

    if (!quest) {
      const exists = await Quest.exists({ _id: questId, userId }).session(session);
      throw exists
        ? new HttpError(409, 'Quest is already completed')
        : new HttpError(404, 'Quest not found');
    }

    const owner = await User.findById(userId).session(session);
    const today = dateInTimeZone(quest.completedAt, owner.timeZone);
    const repeats = quest.recurrence !== 'none';
    // Otherwise each new occurrence could be completed at once, over and over.
    // Throwing rolls back the status change above.
    if (repeats && quest.dueDate > today) {
      throw new HttpError(409, `This quest is available on ${quest.dueDate}`);
    }

    await XPTransaction.create(
      [
        {
          userId,
          questId: quest._id,
          title: quest.title,
          attribute: quest.attribute,
          difficulty: quest.difficulty,
          amount: quest.xpReward,
          type: 'quest_completion',
        },
      ],
      { session },
    );

    const user = await User.findByIdAndUpdate(
      userId,
      { $inc: { totalXp: quest.xpReward } },
      { returnDocument: 'after', session },
    );
    await Skill.updateOne(
      { userId, name: quest.attribute },
      { $inc: { totalXp: quest.xpReward } },
      { upsert: true, session },
    );

    user.set(advanceStreak(user, today));
    const unlocked = await unlockAchievements(user, session);
    await user.save({ session });

    let next = null;
    if (repeats) {
      const { title, description, difficulty, attribute, xpReward, recurrence } = quest;
      const dueDate = nextDueDate(quest.dueDate, recurrence, today);
      [next] = await Quest.create(
        [{ userId, title, description, difficulty, attribute, xpReward, recurrence, dueDate }],
        { session },
      );
    }

    return { quest, user, unlocked, next };
  });
}
