'use client';

import { useAchievementWall, usePathBadges } from '@/lib/hooks/useAchievements';
import { AchievementCard } from '@/components/achievements/AchievementCard';
import { PathBadgeTile } from '@/components/achievements/PathBadgeTile';
import { CATEGORY_LABEL } from '@/lib/achievement-meta';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import type { AchievementCategoryName, AchievementWallItem } from '@/lib/api/types';

const ratio = (a: AchievementWallItem) =>
  a.requiredProgress > 0 ? Math.min(1, a.progress / a.requiredProgress) : a.isCompleted ? 1 : 0;

function groupByCategory(items: AchievementWallItem[]) {
  const order: AchievementCategoryName[] = [];
  const map = new Map<AchievementCategoryName, AchievementWallItem[]>();
  for (const it of items) {
    if (!map.has(it.category)) {
      map.set(it.category, []);
      order.push(it.category);
    }
    map.get(it.category)!.push(it);
  }
  const sortItems = (arr: AchievementWallItem[]) =>
    arr.slice().sort((a, b) => {
      if (a.isCompleted !== b.isCompleted) return a.isCompleted ? -1 : 1; // 已解锁优先
      return ratio(b) - ratio(a); // 进度高优先
    });
  return order.map((c) => ({
    category: c,
    label: CATEGORY_LABEL[c] ?? c,
    items: sortItems(map.get(c)!),
  }));
}

/** 成就页：页头「X / 总数 已解锁」+ 细进度条 + 按分类分组的极简成就墙（两列横排卡）。 */
export default function AchievementsPage() {
  const { data, isLoading, isError } = useAchievementWall();
  const { data: badges } = usePathBadges();

  const total = data?.length ?? 0;
  const unlocked = data?.filter((d) => d.isCompleted).length ?? 0;
  const pct = total > 0 ? Math.round((unlocked / total) * 100) : 0;
  const earnedBadges = badges?.filter((b) => b.isCompleted).length ?? 0;

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">
      {/* 页头：标题 + 右侧解锁计数 */}
      <div className="mb-2 flex items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">成就</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            完成挑战、保持连续打卡，解锁专属成就与奖励。
          </p>
        </div>
        <div className="shrink-0 text-right">
          <div className="text-sm text-muted-foreground">已解锁</div>
          <div className="text-xl font-bold tabular-nums text-foreground">
            {unlocked}
            <span className="text-sm font-normal text-muted-foreground"> / {total}</span>
          </div>
        </div>
      </div>
      <Progress value={pct} className="mb-8 h-1.5" />

      {/* 学习路径徽章 */}
      <section className="mb-8">
        <div className="mb-3 flex items-baseline justify-between border-b border-border pb-2">
          <div>
            <h2 className="text-sm font-semibold text-foreground">学习路径徽章</h2>
            <p className="text-[11px] text-muted-foreground">完成整条学习路径即可永久点亮徽章。</p>
          </div>
          <span className="text-xs tabular-nums text-muted-foreground">
            {earnedBadges}/{badges?.length ?? 0}
          </span>
        </div>
        {badges && badges.length > 0 ? (
          <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-6">
            {badges.map((b) => (
              <PathBadgeTile key={b.id} badge={b} />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-6">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <Skeleton key={i} className="h-52" />
            ))}
          </div>
        )}
      </section>

      {isLoading ? (
        <div className="grid gap-3 sm:grid-cols-2">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
      ) : isError || !data || data.length === 0 ? (
        <p className="text-sm text-muted-foreground">暂无成就数据。</p>
      ) : (
        <div className="space-y-8">
          {groupByCategory(data).map((group) => (
            <section key={group.category}>
              <div className="mb-3 flex items-baseline justify-between border-b border-border pb-2">
                <h2 className="text-sm font-semibold text-foreground">{group.label}</h2>
                <span className="text-xs tabular-nums text-muted-foreground">
                  {group.items.filter((i) => i.isCompleted).length}/{group.items.length}
                </span>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                {group.items.map((item) => (
                  <AchievementCard key={item.id} item={item} />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </main>
  );
}
