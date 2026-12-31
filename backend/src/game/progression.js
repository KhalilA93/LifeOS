/** Total XP needed to reach a level. Going from L to L+1 costs 100 * L. */
export function totalXpForLevel(level) {
  return 50 * level * (level - 1);
}

export function levelFromXp(totalXp) {
  return Math.floor(0.5 + Math.sqrt(0.25 + totalXp / 50));
}

/** Everything the UI needs to draw an XP bar, derived from total XP. */
export function progressFor(totalXp) {
  const level = levelFromXp(totalXp);
  return {
    totalXp,
    level,
    xpIntoLevel: totalXp - totalXpForLevel(level),
    xpForNextLevel: 100 * level,
  };
}
