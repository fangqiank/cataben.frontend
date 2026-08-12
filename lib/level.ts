// 后端等级公式（User.CalculateLevel）：level = floor(sqrt(xp/100)) + 1
// ⇒ 进入 level L 需 100*(L-1)² XP，升到 L+1 需 100*L² XP。
export interface LevelProgress {
  level: number;
  floor: number;      // 当前等级起点 XP
  next: number;       // 下一等级起点 XP
  intoLevel: number;  // 当前等级内已得 XP
  span: number;       // 当前等级全程 XP
  pct: number;        // 0..100
}

export function levelProgress(xp: number, level: number): LevelProgress {
  const floor = 100 * (level - 1) ** 2;
  const next = 100 * level ** 2;
  const span = Math.max(1, next - floor);
  const intoLevel = Math.max(0, xp - floor);
  return { level, floor, next, intoLevel, span, pct: Math.min(100, (intoLevel / span) * 100) };
}
