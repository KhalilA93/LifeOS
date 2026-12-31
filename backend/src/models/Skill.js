import mongoose from 'mongoose';
import { ATTRIBUTES } from '../game/constants.js';

const skillSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    name: { type: String, enum: ATTRIBUTES, required: true },
    totalXp: { type: Number, required: true, default: 0, min: 0 },
  },
  { timestamps: true },
);

skillSchema.index({ userId: 1, name: 1 }, { unique: true });

export default mongoose.model('Skill', skillSchema);
