import { describe, expect, it } from 'vitest';
import { XP_BY_DIFFICULTY } from '../src/game/constants.js';
import { dateInTimeZone } from '../src/game/dates.js';
import { levelFromXp, progressFor, totalXpForLevel } from '../src/game/progression.js';

describe('leveling', () => {
  it.each([
    [0, 1],
    [99, 1],
    [100, 2],
    [299, 2],
    [300, 3],
    [599, 3],
    [600, 4],
  ])('%i XP is level %i', (xp, level) => {
    expect(levelFromXp(xp)).toBe(level);
  });

  it('matches the cumulative threshold exactly for many levels', () => {
    for (let level = 2; level <= 1000; level += 1) {
      expect(levelFromXp(totalXpForLevel(level))).toBe(level);
      expect(levelFromXp(totalXpForLevel(level) - 1)).toBe(level - 1);
    }
  });

  it('reports progress within the level', () => {
    expect(progressFor(125)).toEqual({ totalXp: 125, level: 2, xpIntoLevel: 25, xpForNextLevel: 200 });
  });

  it('uses the roadmap XP rewards', () => {
    expect(XP_BY_DIFFICULTY).toEqual({ easy: 10, medium: 25, hard: 60, epic: 150 });
  });
});

describe('time zones', () => {
  it('gives each zone its own calendar date for the same instant', () => {
    const instant = new Date('2026-03-10T02:00:00Z');
    expect(dateInTimeZone(instant, 'America/New_York')).toBe('2026-03-09');
    expect(dateInTimeZone(instant, 'Asia/Tokyo')).toBe('2026-03-10');
  });
});
