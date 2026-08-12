'use client';

import type { ReactNode } from 'react';
import { Flame, Gem, TrendingUp, Zap } from 'lucide-react';
import { useUser } from '@clerk/nextjs';
import { useCurrentUser } from '@/lib/hooks/useCurrentUser';
import { levelProgress } from '@/lib/level';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';

function initials(name: string): string {
  return name.trim().charAt(0).toUpperCase() || '?';
}

function StatPill({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center gap-2">
      <span className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">{icon}</span>
      <div className="leading-tight">
        <div className="text-sm font-semibold text-foreground tabular-nums">{value}</div>
        <div className="text-xs text-muted-foreground">{label}</div>
      </div>
    </div>
  );
}

export function ProfileStrip() {
  const { user } = useUser();
  const { data: me, isLoading } = useCurrentUser();

  if (isLoading || !me) {
    return (
      <div className="flex items-center gap-4 rounded-xl border bg-card p-4 sm:p-5">
        <Skeleton className="size-16 rounded-full" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-3 w-56" />
        </div>
      </div>
    );
  }

  const lp = levelProgress(me.xp, me.level);
  const img = user?.imageUrl;

  return (
    <div className="rounded-xl border bg-card p-4 sm:p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <Avatar className="size-16">
            {img ? <AvatarImage src={img} alt={me.username} /> : null}
            <AvatarFallback className="text-xl">{initials(me.username)}</AvatarFallback>
          </Avatar>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold text-foreground">{me.username}</h1>
              <span className="rounded-md bg-primary/15 px-1.5 py-0.5 text-xs font-semibold text-primary">Lv.{me.level}</span>
            </div>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {me.successfulSubmissions} 题已解 · 连续 {me.currentStreak} 天
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-4">
          <StatPill icon={<Zap className="size-4" />} label="经验值" value={me.xp.toLocaleString()} />
          <StatPill icon={<Gem className="size-4" />} label="宝石" value={me.gems.toLocaleString()} />
          <StatPill icon={<Flame className="size-4" />} label="连续打卡" value={`${me.currentStreak} 天`} />
          <StatPill icon={<TrendingUp className="size-4" />} label="已解题" value={`${me.successfulSubmissions}`} />
        </div>
      </div>

      <div className="mt-4">
        <div className="mb-1.5 flex items-center justify-between text-xs text-muted-foreground">
          <span>距 Lv.{me.level + 1} 还需 {(lp.next - me.xp).toLocaleString()} XP</span>
          <span className="tabular-nums">{Math.round(lp.pct)}%</span>
        </div>
        <Progress value={lp.pct} />
      </div>
    </div>
  );
}
