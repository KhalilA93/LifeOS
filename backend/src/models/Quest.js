import mongoose from 'mongoose';
import { ATTRIBUTES, DIFFICULTIES } from '../game/constants.js';
import { RECURRENCES } from '../game/recurrence.js';

const questSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, trim: true, maxlength: 1000, default: '' },
    difficulty: { type: String, enum: DIFFICULTIES, required: true },
    attribute: { type: String, enum: ATTRIBUTES, required: true },
    xpReward: { type: Number, required: true },
    status: { type: String, enum: ['active', 'completed'], default: 'active' },
    // A calendar date (YYYY-MM-DD), so it does not shift between time zones.
    dueDate: { type: String, default: null },
    // A repeating quest creates its next occurrence when completed.
    recurrence: { type: String, enum: RECURRENCES, default: 'none' },
    completedAt: { type: Date, default: null },
  },
  { timestamps: true },
);

questSchema.index({ userId: 1, status: 1, dueDate: 1 });

export default mongoose.model('Quest', questSchema);
