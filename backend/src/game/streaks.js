const DAY_MS = 24 * 60 * 60 * 1000;

/** Whole days between two YYYY-MM-DD dates. */
export function daysBetween(from, to) {
  return Math.round((Date.parse(to) - Date.parse(from)) / DAY_MS);
}

/** The streak after completing a quest on `today` (a date in the user's time zone). */
export function advanceStreak({ currentStreak, longestStreak, lastActiveDate }, today) {
  const gap = lastActiveDate ? daysBetween(lastActiveDate, today) : null;
  // Zero or negative: already counted. Negative happens after moving to an earlier time zone.
  if (gap !== null && gap <= 0) return { currentStreak, longestStreak, lastActiveDate };

  const next = gap === 1 ? currentStreak + 1 : 1;
  return { currentStreak: next, longestStreak: Math.max(longestStreak, next), lastActiveDate: today };
}

/** A streak stays alive through the day after the last active one. */
export function activeStreak({ currentStreak, lastActiveDate }, today) {
  return lastActiveDate && daysBetween(lastActiveDate, today) <= 1 ? currentStreak : 0;
}
