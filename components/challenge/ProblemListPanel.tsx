'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search, Check, Lightbulb } from 'lucide-react';
import { useChallenges } from '@/lib/hooks/useChallenges';
import { DifficultyBadge } from '@/components/challenge/DifficultyBadge';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import type { Difficulty } from '@/lib/api/types';

/**
 * 题目列表左栏（三栏挑战页之一）。把原独立 /problems 列表页内联进挑战页：
 * 搜索 + 难度/状态 chip + 紧凑滚动条目（状态✓ / 难度色点 + 标题）。
 * 当前题高亮，点击 router.push 切题；切题时编辑器按题保留草稿（见 [id]/page）。
 */
const DIFFICULTIES: { label: string; value: Difficulty | 'all' }[] = [
  { label: '全部', value: 'all' },
  { label: '入门', value: 'Beginner' },
  { label: '简单', value: 'Easy' },
  { label: '中等', value: 'Medium' },
  { label: '困难', value: 'Hard' },
  { label: '专家', value: 'Expert' },
];

const STATUSES = [
  { label: '全部', value: 'all' as const },
  { label: '已解答', value: 'solved' as const },
  { label: '未解答', value: 'unsolved' as const },
];

type StatusFilter = 'all' | 'solved' | 'unsolved';

export function ProblemListPanel({
  currentId,
  revealedIds = {},
}: {
  currentId: string;
  /** 已揭晓题目 id → true（来自题目页按 id 保留的 reveal 状态，用于显示「已揭晓」tag）。 */
  revealedIds?: Record<string, boolean>;
}) {
  const router = useRouter();
  const { data, isLoading, isError, refetch } = useChallenges();
  const [difficulty, setDifficulty] = useState<Difficulty | 'all'>('all');
  const [status, setStatus] = useState<StatusFilter>('all');
  const [query, setQuery] = useState('');

  // getChallenges 全量拉取，筛选在前端完成（沿用原 /problems 页逻辑）。
  const filtered = useMemo(() => {
    if (!data) return [];
    const q = query.trim().toLowerCase();
    return data.filter((c) => {
      if (difficulty !== 'all' && c.difficulty !== difficulty) return false;
      if (status === 'solved' && !c.isSolved) return false;
      if (status === 'unsolved' && c.isSolved) return false;
      if (q && !c.title.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [data, difficulty, status, query]);

  return (
    <div className="flex h-full flex-col bg-card">
      <div className="flex items-center justify-between px-3 py-2.5">
        <span className="text-sm font-semibold text-foreground">题目</span>
        <span className="text-xs text-muted-foreground">{filtered.length} 题</span>
      </div>

      <div className="px-3 pb-2">
        <div className="relative">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜索题目"
            className="h-8 pl-8 text-sm"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-1 px-3 pb-1.5">
        {DIFFICULTIES.map((d) => (
          <button
            key={d.value}
            type="button"
            onClick={() => setDifficulty(d.value)}
            className={cn(
              'rounded-full px-2 py-0.5 text-xs transition-colors',
              difficulty === d.value
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted text-muted-foreground hover:text-foreground',
            )}
          >
            {d.label}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap gap-1 px-3 pb-2">
        {STATUSES.map((s) => (
          <button
            key={s.value}
            type="button"
            onClick={() => setStatus(s.value)}
            className={cn(
              'rounded-full px-2 py-0.5 text-xs transition-colors',
              status === s.value
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted text-muted-foreground hover:text-foreground',
            )}
          >
            {s.label}
          </button>
        ))}
      </div>

      <div className="mx-3 mb-2 border-t border-border" />

      <ScrollArea className="min-h-0 flex-1">
        <div className="px-2 pb-3">
          {isLoading ? (
            <p className="px-1 py-4 text-xs text-muted-foreground">加载中…</p>
          ) : isError ? (
            <p className="px-1 py-4 text-xs text-danger">
              加载失败。
              <button type="button" className="underline" onClick={() => refetch()}>
                重试
              </button>
            </p>
          ) : filtered.length === 0 ? (
            <p className="px-1 py-4 text-xs text-muted-foreground">没有符合条件的题目。</p>
          ) : (
            <ul className="flex flex-col gap-0.5">
              {filtered.map((c) => {
                const active = c.id === currentId;
                return (
                  <li key={c.id}>
                    <button
                      type="button"
                      onClick={() => router.push(`/problems/${c.id}`)}
                      className={cn(
                        'flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left transition-colors',
                        active ? 'bg-primary/10 text-foreground' : 'text-foreground hover:bg-muted',
                      )}
                    >
                      <span className="flex size-4 shrink-0 items-center justify-center">
                        {c.isSolved ? (
                          <Check className="size-3.5 text-success" strokeWidth={3} />
                        ) : revealedIds[c.id] ? (
                          <Lightbulb className="size-3.5 text-warning" />
                        ) : (
                          <span className="size-2 rounded-full bg-muted-foreground/50" />
                        )}
                      </span>
                      <span className={cn('flex-1 truncate text-sm', active && 'font-medium')}>
                        {c.title}
                      </span>
                      <DifficultyBadge difficulty={c.difficulty} />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}
