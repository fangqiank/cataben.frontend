import { createElement, type ReactNode } from 'react';
import Link from 'next/link';
import { Check, Gem } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { REWARD_ICON } from '@/lib/reward-meta';
import type { RewardDto } from '@/lib/api/types';

interface RewardCardProps {
  reward: RewardDto;
  gems: number;
  pending?: boolean;
  onRedeem: (id: string) => void;
  onEquip: (id: string) => void;
}

/** 单张奖励卡：图标 + 名称/描述 + 宝石价 + 操作按钮（升级解锁/已装备/装备/已拥有/宝石不足/兑换）。 */
export function RewardCard({ reward, gems, pending, onRedeem, onEquip }: RewardCardProps) {
  // 操作按钮按状态优先级渲染。
  let action: ReactNode;
  if (reward.isProOnly) {
    action = (
      <Button size="sm" variant="outline" className="text-primary" asChild>
        <Link href="/membership">升级解锁</Link>
      </Button>
    );
  } else if (reward.isEquipped) {
    action = (
      <Button size="sm" variant="secondary" disabled>
        <Check className="size-3.5" />已装备
      </Button>
    );
  } else if (reward.isOwned) {
    action = reward.category === 'StreakFreeze' ? (
      <Button size="sm" variant="secondary" disabled>
        <Check className="size-3.5" />已拥有
      </Button>
    ) : (
      <Button size="sm" variant="outline" disabled={pending} onClick={() => onEquip(reward.id)}>
        {pending ? '处理中…' : '装备'}
      </Button>
    );
  } else {
    action = gems < reward.cost ? (
      <Button size="sm" variant="outline" disabled>宝石不足</Button>
    ) : (
      <Button size="sm" disabled={pending} onClick={() => onRedeem(reward.id)}>
        {pending ? '处理中…' : '兑换'}
      </Button>
    );
  }

  return (
    <div className="flex items-center gap-3 rounded-lg border border-border bg-card p-3.5">
      <div className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-primary/10">
        {createElement(REWARD_ICON[reward.icon] ?? Gem, {
          className: 'size-5 text-primary',
          'aria-hidden': true,
        })}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          <h3 className="truncate text-sm font-semibold text-foreground">{reward.name}</h3>
          {reward.isProOnly && <Badge variant="secondary" className="shrink-0">Pro</Badge>}
        </div>
        <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">{reward.description}</p>
      </div>
      <div className="flex shrink-0 flex-col items-end gap-1.5">
        {!reward.isProOnly && reward.cost > 0 && (
          <span className="flex items-center gap-1 text-sm font-semibold tabular-nums text-foreground">
            <Gem className="size-3.5 text-primary" />{reward.cost}
          </span>
        )}
        {action}
      </div>
    </div>
  );
}
