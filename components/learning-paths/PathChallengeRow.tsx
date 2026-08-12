import Link from 'next/link';
import { Check, ChevronRight, Zap } from 'lucide-react';
import { DifficultyBadge } from '@/components/challenge/DifficultyBadge';
import { cn } from '@/lib/utils';
import type { ChallengeBriefDto, ChallengeType, Difficulty } from '@/lib/api/types';

/** 题型标签（中文）。 */
const TYPE_LABEL: Record<ChallengeType, string> = {
  Algorithm: '算法',
  Database: '数据库',
  Sql: 'SQL',
  Architecture: '架构',
  Refactoring: '重构',
  Security: '安全',
  Testing: '测试',
  DesignPrinciples: '设计原则',
};

/** 路径详情中的单个题目行：序号/完成勾 + 标题 + 简介 + 难度/XP/题型，点击跳题目页。 */
export function PathChallengeRow({
  challenge,
  index,
}: {
  challenge: ChallengeBriefDto;
  index: number;
}) {
  return (
    <Link
      href={`/problems/${challenge.id}`}
      className="flex items-center gap-4 rounded-xl border border-border bg-card px-4 py-3.5 transition-colors hover:border-primary/40 hover:bg-accent/50"
    >
      <span
        className={cn(
          'flex size-9 shrink-0 items-center justify-center rounded-full text-sm font-semibold',
          challenge.isCompleted
            ? 'bg-primary/15 text-primary'
            : 'bg-muted text-muted-foreground',
        )}
      >
        {challenge.isCompleted ? <Check className="size-4" /> : index + 1}
      </span>

      <div className="min-w-0 flex-1">
        <p
          className={cn(
            'truncate text-sm font-semibold',
            challenge.isCompleted ? 'text-muted-foreground' : 'text-foreground',
          )}
        >
          {challenge.title}
        </p>
        {challenge.description ? (
          <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">
            {challenge.description}
          </p>
        ) : null}
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <span className="hidden rounded bg-muted px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground sm:inline">
          {TYPE_LABEL[challenge.type] ?? challenge.type}
        </span>
        <DifficultyBadge difficulty={challenge.difficulty as Difficulty} />
        <span className="flex items-center gap-0.5 text-xs font-medium text-primary">
          <Zap className="size-3" />
          {challenge.xpReward}
        </span>
      </div>

      <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
    </Link>
  );
}
