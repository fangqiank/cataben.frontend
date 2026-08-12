import { cn } from '@/lib/utils';
import { RARITY } from '@/lib/achievement-meta';
import type { AchievementRarityName } from '@/lib/api/types';

/** 稀有度徽标：按稀有度语义色着色。 */
export function RarityBadge({ rarity }: { rarity: AchievementRarityName }) {
  const r = RARITY[rarity] ?? RARITY.Common;
  return (
    <span className={cn('shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium', r.bg, r.text)}>
      {r.label}
    </span>
  );
}
