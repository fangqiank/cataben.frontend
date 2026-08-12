'use client';

import { Check, Gem, Zap } from 'lucide-react';
import { useActiveQuests, useClaimQuest } from '@/lib/hooks/useQuests';
import type { UserQuestDto } from '@/lib/api/types';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';

const VIRTUAL_ID = '00000000-0000-0000-0000-000000000000';

function QuestRow({ q }: { q: UserQuestDto }) {
  const claim = useClaimQuest();
  const isVirtual = q.id === VIRTUAL_ID;
  const pct = q.threshold > 0 ? Math.min(100, (q.progress / q.threshold) * 100) : 0;

  return (
    <div className="flex items-center gap-3 rounded-lg border bg-background/40 p-3">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-lg">{q.icon}</span>

      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <span className="truncate text-sm font-medium text-foreground">{q.name}</span>
          <span className="shrink-0 text-xs tabular-nums text-muted-foreground">{q.progress}/{q.threshold}</span>
        </div>
        <p className="truncate text-xs text-muted-foreground">{q.description}</p>
        <Progress value={pct} className="mt-1.5 h-1.5" />
      </div>

      <div className="flex shrink-0 flex-col items-end gap-1.5">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-0.5"><Zap className="size-3" />{q.xpReward}</span>
          <span className="inline-flex items-center gap-0.5"><Gem className="size-3" />{q.gemReward}</span>
        </div>
        {q.isClaimed ? (
          <span className="inline-flex items-center gap-1 text-xs font-medium text-primary">
            <Check className="size-3" />已领取
          </span>
        ) : q.isCompleted && !isVirtual ? (
          <Button
            size="sm"
            className="h-6 px-2 text-xs"
            disabled={claim.isPending}
            onClick={() => claim.mutate(q.id)}
          >
            {claim.isPending ? '领取中' : '领取'}
          </Button>
        ) : null}
      </div>
    </div>
  );
}

function QuestSection({ title, quests }: { title: string; quests: UserQuestDto[] }) {
  if (quests.length === 0) return null;
  return (
    <div>
      <h3 className="mb-2 text-xs font-medium tracking-wide text-muted-foreground">{title}</h3>
      <div className="space-y-2">{quests.map((q) => <QuestRow key={`${q.questId}-${q.id}`} q={q} />)}</div>
    </div>
  );
}

export function QuestsCard() {
  const { data, isLoading, isError } = useActiveQuests();
  const daily = (data ?? []).filter((q) => q.cadence === 'Daily');
  const weekly = (data ?? []).filter((q) => q.cadence === 'Weekly');

  return (
    <div className="rounded-xl border bg-card p-4 sm:p-5">
      <h2 className="mb-3 text-sm font-semibold text-foreground">任务</h2>
      {isLoading ? (
        <div className="space-y-2">
          {[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-16 w-full" />)}
        </div>
      ) : isError ? (
        <p className="py-8 text-center text-sm text-danger">任务加载失败。</p>
      ) : data && data.length > 0 ? (
        <div className="space-y-4">
          <QuestSection title="今日任务" quests={daily} />
          <QuestSection title="本周任务" quests={weekly} />
        </div>
      ) : (
        <p className="py-8 text-center text-sm text-muted-foreground">暂无任务。</p>
      )}
    </div>
  );
}
