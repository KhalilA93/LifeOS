import { z } from 'zod';
import { ATTRIBUTES, DIFFICULTIES } from '../game/constants.js';
import { isValidTimeZone } from '../game/dates.js';
import { RECURRENCES } from '../game/recurrence.js';

const email = z.string().trim().toLowerCase().pipe(z.email());
// bcrypt ignores everything after 72 bytes, so longer passwords are rejected.
const password = z
  .string()
  .min(8, 'must be at least 8 characters')
  .refine((value) => Buffer.byteLength(value) <= 72, 'must be at most 72 bytes');
const username = z.string().trim().min(2).max(30);
const timeZone = z.string().refine(isValidTimeZone, 'unknown time zone');

export const registerSchema = z.object({ email, password, username, timeZone: timeZone.default('UTC') });
export const loginSchema = z.object({ email, password: z.string().min(1) });
export const profileSchema = z.object({ username, timeZone }).partial();

const questFields = {
  title: z.string().trim().min(1, 'is required').max(120),
  description: z.string().trim().max(1000),
  difficulty: z.enum(DIFFICULTIES),
  attribute: z.enum(ATTRIBUTES),
  dueDate: z.iso.date().nullable(),
  recurrence: z.enum(RECURRENCES),
};

export const createQuestSchema = z.object({
  ...questFields,
  description: questFields.description.default(''),
  dueDate: questFields.dueDate.default(null),
  recurrence: questFields.recurrence.default('none'),
});
export const updateQuestSchema = z.object(questFields).partial();
export const questFilterSchema = z
  .object({ status: z.enum(['active', 'completed']), attribute: z.enum(ATTRIBUTES) })
  .partial();
