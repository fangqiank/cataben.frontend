'use client';

import { Gem } from 'lucide-react';
import { useCurrentUser } from '@/lib/hooks/useCurrentUser';
import { useEquipReward, useRedeemReward, useRewardStore } from '@/lib/hooks/useRewards';
import { RewardCard } from '@/components/rewards/RewardCard';
import { Skeleton } from '@/components/ui/skeleton';
import { CATEGORY_LABEL, CATEGORY_ORDER } from '@/lib/reward-meta';

/** 奖励商店页（对齐 030）：页头（标题 + 真实宝石余额）+ 三分类分区（称号/主题/连续保护）卡片网格。 */
export default function RewardsPage() {
  const { data: me } = useCurrentUser();
  const { data, isPending, isError } = useRewardStore();
  const redeem = useRedeemReward();
  const equip = useEquipReward();

  // 当前正在兑换/装备的奖励 id（用于禁用对应卡片的按钮）。
  const pendingId = redeem.isPending
    ? redeem.variables ?? null
    : equip.isPending
      ? equip.variables ?? null
      : null;

  const gems = me?.gems ?? 0;
  const rewards = data?.rewards ?? [];

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">
      {/* 页头：标题 + 宝石余额 */}
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-foreground">奖励商店</h1>
          <p className="mt-1 text-sm text-muted-foreground">用解题赚取的宝石兑换称号、主题与连续保护。</p>
        </div>
        <span className="flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-1.5 text-sm font-semibold text-foreground">
          <Gem className="size-4 text-primary" />
          {gems.toLocaleString()}
          <span className="ml-0.5 text-xs font-normal text-muted-foreground">宝石</span>
        </span>
      </div>

      {isPending ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-20 w-full rounded-lg" />
          ))}
        </div>
      ) : isError || rewards.length === 0 ? (
        <p className="text-sm text-muted-foreground">暂无可兑换的奖励。</p>
      ) : (
        <div className="space-y-8">
          {CATEGORY_ORDER.map((cat) => {
            const items = rewards.filter((r) => r.category === cat);
            if (items.length === 0) return null;
            return (
              <section key={cat}>
                <h2 className="mb-3 border-b border-border pb-1.5 text-sm font-semibold text-foreground">
                  {CATEGORY_LABEL[cat]}
                </h2>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {items.map((r) => (
                    <RewardCard
                      key={r.id}
                      reward={r}
                      gems={gems}
                      pending={pendingId === r.id}
                      onRedeem={(id) => redeem.mutate(id)}
                      onEquip={(id) => equip.mutate(id)}
                    />
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </main>
  );
}
