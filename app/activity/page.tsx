'use client';

import Link from 'next/link';
import { useMemo } from 'react';
import { useSubmissionHistory } from '@/lib/hooks/useActivity';
import { useChallenges } from '@/lib/hooks/useChallenges';
import type { Difficulty, SubmissionHistoryItemDto } from '@/lib/api/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DifficultyBadge } from '@/components/challenge/DifficultyBadge';
import { StatusBadge } from '@/components/activity/StatusBadge';
import { Skeleton } from '@/components/ui/skeleton';
import { formatRelativeTime, formatScore, formatTime } from '@/lib/format';

/** 「最近提交」最多展示条数。 */
const RECENT_LIMIT = 20;

/**
 * 动态页（对齐截图 034）：已解题目 + 最近提交两区，均接真实数据，仅数据真为空时显示空态。
 * 题目标题/难度由公开题库 GET /api/challenge 客户端拼装——纯前端、零后端改动。
 */
export default function ActivityPage() {
  const { data: submissions, isLoading, isError } = useSubmissionHistory(1, 200);
  const { data: challenges } = useChallenges();

  const challengeMap = useMemo(() => {
    const m = new Map<string, { title: string; difficulty: Difficulty }>();
    for (const c of challenges ?? []) m.set(c.id, { title: c.title, difficulty: c.difficulty });
    return m;
  }, [challenges]);

  // 已解题目：成功提交按 challengeId 去重，保留最新一条（submittedAt 最新）。
  const solved = useMemo(() => {
    const latest = new Map<string, SubmissionHistoryItemDto>();
    for (const s of submissions ?? []) {
      if (!s.isSuccessful) continue;
      const prev = latest.get(s.challengeId);
      if (!prev || new Date(s.submittedAt) > new Date(prev.submittedAt)) {
        latest.set(s.challengeId, s);
      }
    }
    return [...latest.values()].sort(
      (a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime(),
    );
  }, [submissions]);

  // 最近提交：接口已按 SubmittedAt DESC，直接取前 N。
  const recent = useMemo(() => (submissions ?? []).slice(0, RECENT_LIMIT), [submissions]);

  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">动态</h1>
        <p className="mt-1 text-sm text-muted-foreground">你的提交记录与已解题目。</p>
      </div>

      <div className="space-y-6">
        {/* 已解题目 */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base font-semibold text-foreground">
              已解题目
              {solved.length > 0 && (
                <span className="ml-2 text-xs font-normal text-muted-foreground">
                  共 {solved.length} 道
                </span>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-24 w-full" />
            ) : isError ? (
              <p className="py-6 text-center text-sm text-danger">加载失败。</p>
            ) : solved.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted-foreground">
                还没有解开的题目。
                <Link href="/problems" className="ml-1 text-primary hover:text-brand-dark">
                  去解题 →
                </Link>
              </p>
            ) : (
              <ul className="divide-y divide-border">
                {solved.map((s) => {
                  const c = challengeMap.get(s.challengeId);
                  return (
                    <li key={s.challengeId} className="flex items-center gap-3 py-2.5">
                      {c ? <DifficultyBadge difficulty={c.difficulty} /> : null}
                      <Link
                        href={`/problems/${s.challengeId}`}
                        className="flex-1 truncate font-medium text-foreground hover:text-primary"
                      >
                        {c?.title ?? `题目 ${s.challengeId.slice(0, 8)}`}
                      </Link>
                      <span className="shrink-0 text-xs text-muted-foreground">
                        已解于 {formatRelativeTime(s.submittedAt)}
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </CardContent>
        </Card>

        {/* 最近提交 */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base font-semibold text-foreground">最近提交</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-40 w-full" />
            ) : isError ? (
              <p className="py-6 text-center text-sm text-danger">加载失败。</p>
            ) : recent.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted-foreground">暂无提交记录。</p>
            ) : (
              <ul className="divide-y divide-border">
                {recent.map((s) => {
                  const c = challengeMap.get(s.challengeId);
                  return (
                    <li key={s.id} className="flex items-center gap-3 py-2.5">
                      <StatusBadge status={s.status} isSuccessful={s.isSuccessful} />
                      <Link
                        href={`/problems/${s.challengeId}`}
                        className="flex-1 truncate font-medium text-foreground hover:text-primary"
                      >
                        {c?.title ?? `题目 ${s.challengeId.slice(0, 8)}`}
                      </Link>
                      <span className="shrink-0 text-xs text-muted-foreground">
                        {formatScore(s.scorePercentage)}
                      </span>
                      <span className="hidden shrink-0 text-xs text-muted-foreground sm:inline">
                        {formatTime(s.executionTimeMs)}
                      </span>
                      <span className="shrink-0 text-xs text-muted-foreground">
                        {formatRelativeTime(s.submittedAt)}
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
