import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    username: { type: String, required: true, trim: true, maxlength: 30 },
    timeZone: { type: String, required: true, default: 'UTC' },
    totalXp: { type: Number, required: true, default: 0, min: 0 },
    currentStreak: { type: Number, required: true, default: 0 },
    longestStreak: { type: Number, required: true, default: 0 },
    // The last local date (YYYY-MM-DD) on which a quest was completed.
    lastActiveDate: { type: String, default: null },
  },
  { timestamps: true },
);

export default mongoose.model('User', userSchema);
