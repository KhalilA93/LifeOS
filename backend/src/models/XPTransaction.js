import mongoose from 'mongoose';
import { ATTRIBUTES, DIFFICULTIES } from '../game/constants.js';

const xpTransactionSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    type: { type: String, enum: ['quest_completion', 'achievement_bonus'], required: true },
    amount: { type: Number, required: true },
    // Quest or achievement name, copied so history survives deletion.
    title: { type: String, required: true },
    // The next three apply to quest rewards only.
    questId: { type: mongoose.Schema.Types.ObjectId, ref: 'Quest' },
    attribute: { type: String, enum: ATTRIBUTES },
    difficulty: { type: String, enum: DIFFICULTIES },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

// One reward per quest, enforced by the database.
xpTransactionSchema.index(
  { questId: 1, type: 1 },
  { unique: true, partialFilterExpression: { questId: { $exists: true } } },
);
xpTransactionSchema.index({ userId: 1, createdAt: -1 });

export default mongoose.model('XPTransaction', xpTransactionSchema);
