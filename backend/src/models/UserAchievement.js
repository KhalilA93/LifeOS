import mongoose from 'mongoose';

// Definitions live in game/achievements.js; this records who has unlocked what.
const userAchievementSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    key: { type: String, required: true },
  },
  { timestamps: { createdAt: 'unlockedAt', updatedAt: false } },
);

userAchievementSchema.index({ userId: 1, key: 1 }, { unique: true });

export default mongoose.model('UserAchievement', userAchievementSchema);
