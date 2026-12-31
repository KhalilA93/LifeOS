import { describe, expect, it } from 'vitest';
import { activeStreak, advanceStreak } from '../src/game/streaks.js';

const state = { currentStreak: 4, longestStreak: 6, lastActiveDate: '2026-02-28' };

describe('streaks', () => {
  it('starts at one', () => {
    const fresh = { currentStreak: 0, longestStreak: 0, lastActiveDate: null };
    expect(advanceStreak(fresh, '2026-03-01')).toMatchObject({ currentStreak: 1, longestStreak: 1 });
  });

  it('continues across a month boundary', () => {
    expect(advanceStreak(state, '2026-03-01')).toMatchObject({ currentStreak: 5, longestStreak: 6 });
  });

  it('resets after a missed day', () => {
    expect(advanceStreak(state, '2026-03-02')).toMatchObject({ currentStreak: 1, longestStreak: 6 });
  });

  it('does not change for the same day or an earlier one', () => {
    expect(advanceStreak(state, '2026-02-28')).toEqual(state);
    expect(advanceStreak(state, '2026-02-27')).toEqual(state);
  });

  it('stays alive until a full day is missed', () => {
    expect(activeStreak(state, '2026-03-01')).toBe(4);
    expect(activeStreak(state, '2026-03-02')).toBe(0);
  });
});
