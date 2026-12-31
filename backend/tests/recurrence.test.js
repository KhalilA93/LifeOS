import { describe, expect, it } from 'vitest';
import { nextDueDate } from '../src/game/recurrence.js';

describe('nextDueDate', () => {
  it.each([
    ['daily', '2026-12-31', '2026-12-31', '2027-01-01'],
    ['daily', '2026-03-01', '2026-03-10', '2026-03-11'],
    ['weekly', '2026-03-02', '2026-03-02', '2026-03-09'],
    ['weekly', '2026-03-02', '2026-03-19', '2026-03-23'],
  ])('%s due %s, completed %s', (recurrence, due, today, next) => {
    expect(nextDueDate(due, recurrence, today)).toBe(next);
  });
});
