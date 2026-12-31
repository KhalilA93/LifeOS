import { daysBetween } from './streaks.js';

export const RECURRENCE_DAYS = Object.freeze({ daily: 1, weekly: 7 });
export const RECURRENCES = Object.freeze(['none', ...Object.keys(RECURRENCE_DAYS)]);

/**
 * The next due date after today, stepping from the old one so that a weekly quest
 * keeps its weekday. Missed occurrences are skipped, not piled up.
 */
export function nextDueDate(dueDate, recurrence, today) {
  const interval = RECURRENCE_DAYS[recurrence];
  const steps = Math.max(1, Math.floor(daysBetween(dueDate, today) / interval) + 1);
  const next = new Date(Date.parse(dueDate));
  next.setUTCDate(next.getUTCDate() + steps * interval);
  return next.toISOString().slice(0, 10);
}
