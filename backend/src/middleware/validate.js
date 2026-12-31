import mongoose from 'mongoose';
import { HttpError } from './errors.js';

/** Parses input with a zod schema. Unknown fields are dropped. */
export function parse(schema, input) {
  const result = schema.safeParse(input ?? {});
  if (!result.success) {
    const [issue] = result.error.issues;
    const field = issue.path.join('.');
    throw new HttpError(400, field ? `${field}: ${issue.message}` : issue.message);
  }
  return result.data;
}

export function requireObjectId(req, res, next, id) {
  if (!mongoose.isValidObjectId(id)) throw new HttpError(404, 'Quest not found');
  next();
}
