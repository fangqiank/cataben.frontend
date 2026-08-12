'use client';

import { useRouter } from 'next/navigation';
import { Gem, Zap } from 'lucide-react';
import { useDailyChallenge } from '@/lib/hooks/useDashboard';
import { DifficultyBadge } from '@/components/challenge/DifficultyBadge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';

export function DailyChallengeCard() {
  const { data, isLoading, isError } = useDailyChallenge();
  const router = useRouter();

  return (
    <div className="rounded-xl border bg-card p-4 sm:p-5">
      <div className="flex items-center justify-between gap-4">
        <div className="min-w-0">
          <h2 className="text-sm font-semibold text-foreground">每日挑战</h2>
          {isLoading ? (
            <div className="mt-2 space-y-2">
              <Skeleton className="h-5 w-48" />
              <Skeleton className="h-4 w-32" />
            </div>
          ) : isError || !data ? (
            <p className="mt-2 text-sm text-danger">暂无每日挑战。</p>
          ) : (
            <>
              <div className="mt-1.5 flex items-center gap-2">
                <span className="truncate text-base font-medium text-foreground">{data.challenge.title}</span>
                <DifficultyBadge difficulty={data.challenge.difficulty} />
              </div>
              <div className="mt-1 flex items-center gap-3 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1"><Zap className="size-3" />{data.challenge.xpReward} XP</span>
                <span className="inline-flex items-center gap-1"><Gem className="size-3" />{data.challenge.gemReward}</span>
              </div>
            </>
          )}
        </div>
        <Button
          size="sm"
          className="shrink-0"
          disabled={!data}
          onClick={() => data && router.push(`/problems/${data.challenge.id}`)}
        >
          去挑战
        </Button>
      </div>
    </div>
  );
}
