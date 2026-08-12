'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft, BookOpen, CheckCircle2, Gem, ListChecks, Play, Zap } from 'lucide-react';
import { useLearningPathDetail } from '@/lib/hooks/useLearningPaths';
import { PathChallengeRow } from '@/components/learning-paths/PathChallengeRow';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import type { ChallengeBriefDto } from '@/lib/api/types';

/** 学习路径详情页（接 GET /api/learningpath/{id}）：路径头（图标/简介/进度/统计/继续学习）+ 有序题目序列。 */
export default function LearningPathDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data: path, isLoading, isError } = useLearningPathDetail(id);

  if (isLoading) {
    return (
      <main className="mx-auto w-full max-w-5xl flex-1 space-y-5 px-4 py-8">
        <Skeleton className="h-5 w-28" />
        <Skeleton className="h-48" />
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-16" />
        ))}
      </main>
    );
  }

  if (isError || !path) {
    return (
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">
        <p className="text-sm text-muted-foreground">
          路径不存在或加载失败。{' '}
          <Link href="/learning-paths" className="text-primary hover:underline">
            返回列表
          </Link>
        </p>
      </main>
    );
  }

  // CTA：跳到第一道未完成的题目；全部完成则回到第一道复习。
  const firstIncomplete = path.challenges.find((c: ChallengeBriefDto) => !c.isCompleted);
  const ctaTarget = firstIncomplete ?? path.challenges[0];
  const ctaLabel = path.isCompleted
    ? '复习课程'
    : path.completedChallenges > 0
      ? '继续学习'
      : '开始学习';

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 space-y-6 px-4 py-8">
      <Link
        href="/learning-paths"
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-primary"
      >
        <ArrowLeft className="size-4" /> 学习路径
      </Link>

      {/* 路径头 */}
      <Card className="overflow-hidden border-primary/20 bg-gradient-to-br from-primary/10 via-primary/5 to-transparent">
        <CardContent className="space-y-5">
          <div className="flex items-start gap-4">
            <span className="flex size-16 shrink-0 items-center justify-center rounded-2xl bg-primary/15 text-3xl text-primary">
              {path.icon ?? <BookOpen className="size-7" />}
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-bold text-foreground">{path.name}</h1>
                <Badge variant="secondary">{path.level}</Badge>
                {path.isCompleted ? (
                  <Badge className="gap-1 bg-primary/15 text-primary hover:bg-primary/15">
                    <CheckCircle2 className="size-3" /> 已完成
                  </Badge>
                ) : null}
              </div>
              <p className="mt-1.5 text-sm text-muted-foreground">{path.description}</p>
            </div>
          </div>

          {/* 进度 */}
          <div>
            <div className="mb-1.5 flex items-center justify-between text-sm">
              <span className="text-muted-foreground">学习进度</span>
              <span className="font-medium text-foreground">
                {path.completedChallenges}/{path.totalChallenges} 题 · {path.progress}%
              </span>
            </div>
            <Progress value={path.progress} />
          </div>

          {/* 统计 + CTA */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-primary/10 pt-4">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <ListChecks className="size-4 text-primary" />
                {path.totalChallenges} 道题目
              </span>
              <span className="flex items-center gap-1.5">
                <Zap className="size-4 text-primary" />
                {path.xpReward} XP
              </span>
              <span className="flex items-center gap-1.5">
                <Gem className="size-4 text-warning" />
                {path.gemReward} 宝石
              </span>
            </div>
            {ctaTarget ? (
              <Button asChild size="sm">
                <Link href={`/problems/${ctaTarget.id}`}>
                  <Play className="size-4" />
                  {ctaLabel}
                </Link>
              </Button>
            ) : null}
          </div>
        </CardContent>
      </Card>

      {/* 题目序列 */}
      <div>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-base font-semibold text-foreground">课程内容</h2>
          <span className="text-sm text-muted-foreground">{path.challenges.length} 节</span>
        </div>
        <div className="space-y-2.5">
          {path.challenges.length === 0 ? (
            <p className="text-sm text-muted-foreground">该路径暂无题目。</p>
          ) : (
            path.challenges.map((c, i) => (
              <PathChallengeRow key={c.id} challenge={c} index={i} />
            ))
          )}
        </div>
      </div>
    </main>
  );
}
