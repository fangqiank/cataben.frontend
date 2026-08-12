'use client';

import { useState } from 'react';
import { Crown, Medal } from 'lucide-react';
import { useLeaderboard } from '@/lib/hooks/useDashboard';
import { useCurrentUser } from '@/lib/hooks/useCurrentUser';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import type { LeaderboardPeriod } from '@/lib/api/types';

const TABS: { value: LeaderboardPeriod; label: string }[] = [
  { value: 'all', label: '总榜' },
  { value: 'month', label: '本月' },
  { value: 'week', label: '本周' },
  { value: 'last30', label: '近30天' },
  { value: 'last7', label: '近7天' },
];

const NOTE: Record<LeaderboardPeriod, string> = {
  all: '自第一天起获得的所有经验值。',
  month: '本月（自然月）内通过解题获得的经验值。',
  week: '本周（自然周）内通过解题获得的经验值。',
  last30: '最近 30 天内通过解题获得的经验值。',
  last7: '最近 7 天内通过解题获得的经验值。',
};

function initials(name: string): string {
  return name.trim().charAt(0).toUpperCase() || '?';
}

/** 排行榜页（对齐 029）：标题 + 5 时段分段控件 + 说明 + 扁平排行列表（排名/头像/用户名/等级/XP）。 */
export default function LeaderboardPage() {
  const [period, setPeriod] = useState<LeaderboardPeriod>('all');
  const { data: me } = useCurrentUser();
  const { data, isPending, isError } = useLeaderboard(50, period);

  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8">
      {/* 页头：标题 + 时段分段控件 */}
      <div className="mb-2 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-foreground">排行榜</h1>
          <p className="mt-1 text-sm text-muted-foreground">通过解题积累经验值，登上荣誉榜单。</p>
        </div>
        <div role="tablist" className="inline-flex rounded-lg border border-border bg-muted/40 p-0.5">
          {TABS.map((t) => (
            <button
              key={t.value}
              role="tab"
              aria-selected={period === t.value}
              onClick={() => setPeriod(t.value)}
              className={cn(
                'rounded-md px-2.5 py-1 text-xs font-medium transition sm:text-[13px]',
                period === t.value
                  ? 'bg-primary text-primary-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground',
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>
      <p className="mb-5 text-xs text-muted-foreground">{NOTE[period]}</p>

      {isPending ? (
        <div className="space-y-2">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="h-12 w-full rounded-lg" />
          ))}
        </div>
      ) : isError || !data || data.length === 0 ? (
        <p className="text-sm text-muted-foreground">暂无排行数据。</p>
      ) : (
        <ol className="space-y-1">
          {data.map((e) => {
            const isMe = !!me && e.id === me.id;
            return (
              <li
                key={e.id}
                className={cn(
                  'flex items-center gap-3 rounded-lg border border-transparent px-3 py-2.5',
                  isMe && 'border-primary/20 bg-primary/10',
                )}
              >
                {/* 排名：1 金冠 / 2-3 奖牌 / 其余数字 */}
                <span className="flex w-7 shrink-0 items-center justify-center">
                  {e.rank === 1 ? (
                    <Crown className="size-5 text-warning" />
                  ) : e.rank === 2 ? (
                    <Medal className="size-5 text-muted-foreground" />
                  ) : e.rank === 3 ? (
                    <Medal className="size-5 text-warning/70" />
                  ) : (
                    <span className="text-sm font-semibold tabular-nums text-muted-foreground">{e.rank}</span>
                  )}
                </span>
                {/* 头像 */}
                <Avatar size="sm">
                  {e.avatarUrl ? <AvatarImage src={e.avatarUrl} alt={e.name} /> : null}
                  <AvatarFallback>{initials(e.name)}</AvatarFallback>
                </Avatar>
                {/* 用户名 */}
                <span
                  className={cn(
                    'min-w-0 flex-1 truncate text-sm',
                    isMe ? 'font-semibold text-primary' : 'font-medium text-foreground',
                  )}
                >
                  {e.name}
                  {isMe && '（你）'}
                </span>
                {/* 等级 */}
                <span className="shrink-0 rounded bg-muted px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground">
                  Lv {e.level}
                </span>
                {/* XP（时段口径下为该时段解题 XP） */}
                <span className="w-24 shrink-0 text-right text-sm font-semibold tabular-nums text-foreground">
                  {e.xp.toLocaleString()}
                  <span className="ml-0.5 text-[11px] font-normal text-muted-foreground">XP</span>
                </span>
              </li>
            );
          })}
        </ol>
      )}
    </main>
  );
}
