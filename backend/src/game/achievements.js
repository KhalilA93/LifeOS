/** `progress` reads one number from the player's stats; reaching `target` unlocks. */
const define = (key, name, description, stat, target, bonusXp) => ({
  key,
  name,
  description,
  target,
  bonusXp,
  progress: (stats) => Math.min(stats[stat], target),
});

export const ACHIEVEMENTS = Object.freeze([
  define('first_quest', 'First Steps', 'Complete your first quest', 'questsCompleted', 1, 10),
  define('ten_quests', 'Adventurer', 'Complete 10 quests', 'questsCompleted', 10, 50),
  define('fifty_quests', 'Veteran', 'Complete 50 quests', 'questsCompleted', 50, 150),
  define('epic_win', 'Epic Win', 'Complete an epic quest', 'epicCompleted', 1, 25),
  define('level_5', 'Rising Hero', 'Reach level 5', 'level', 5, 50),
  define('specialist', 'Specialist', 'Reach level 3 in any attribute', 'bestAttributeLevel', 3, 30),
  define('well_rounded', 'Well Rounded', 'Earn XP in all five attributes', 'attributesTrained', 5, 50),
  define('streak_3', 'On a Roll', 'Keep a 3 day streak', 'longestStreak', 3, 20),
  define('streak_7', 'Week Warrior', 'Keep a 7 day streak', 'longestStreak', 7, 70),
  define('streak_30', 'Unstoppable', 'Keep a 30 day streak', 'longestStreak', 30, 300),
]);
