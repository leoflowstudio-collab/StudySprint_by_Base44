export const RANK_THRESHOLDS = [0, 500, 1500, 3500, 7500];
export const RANK_NAMES = ['Bronze', 'Silver', 'Gold', 'Diamond', 'World No.1'];

export const LEVEL_THRESHOLDS = [0, 500, 1500, 3500, 7500, 15000];
export const LEVEL_NAMES = ['Beginner', 'Focus Learner', 'Study Pro', 'Master', 'Legend'];

export function getRankFromXP(xp) {
  let rankIdx = 0;
  for (let i = 0; i < RANK_THRESHOLDS.length; i++) {
    if (xp >= RANK_THRESHOLDS[i]) rankIdx = i;
  }
  return RANK_NAMES[rankIdx];
}

export function getLevelInfo(xp) {
  let lvl = 0;
  for (let i = 0; i < LEVEL_THRESHOLDS.length - 1; i++) {
    if (xp >= LEVEL_THRESHOLDS[i]) lvl = i;
  }
  const current = LEVEL_THRESHOLDS[lvl];
  const next = LEVEL_THRESHOLDS[lvl + 1] || (xp + 1000);
  const pct = Math.min(((xp - current) / (next - current)) * 100, 100);
  return { name: LEVEL_NAMES[lvl] || 'Legend', pct, next, lvl };
}