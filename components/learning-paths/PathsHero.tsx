import { GraduationCap } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import type { LearningPathDto } from '@/lib/api/types';

/**
 * 学习路径列表页顶部 hero：标题 + 副标题 + 统计 chip + 完成进度条 + 右侧绿色装饰块。
 * 进度数据来自列表端点 LearningPathDto.isCompleted（后端按当前用户已解题实时算出，无需 N+1 detail 调用）。
 * 图标/配色复用 PathCard 的 bg-primary/10 + text-primary 处理，保持设计语言一致。
 * 纯展示组件，无 hook，无需 'use client'。
 */
export function PathsHero({ paths }: { paths: LearningPathDto[] }) {
  const pathCount = paths.length;
  const totalChallenges = paths.reduce((sum, p) => sum + (p.challengeCount ?? 0), 0);
  const totalXp = paths.reduce((sum, p) => sum + (p.xpReward ?? 0), 0);
  const completedPaths = paths.filter((p) => p.isCompleted).length;
  const progressPct = pathCount > 0 ? (completedPaths / pathCount) * 100 : 0;

  return (
    <Card className="mb-8 overflow-hidden border-border shadow-sm">
      <CardContent className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-3">
            <span className="flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <GraduationCap className="size-6" />
            </span>
            <h1 className="text-2xl font-bold text-foreground">学习路径</h1>
          </div>
          <p className="text-sm text-muted-foreground">按主题循序渐进，系统化掌握编程技能。</p>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
            <span>{pathCount} 条路径</span>
            <span aria-hidden>·</span>
            <span>{totalChallenges} 道题</span>
            <span aria-hidden>·</span>
            <span>{totalXp} XP</span>
          </div>

          {/* 完成进度：completedPaths 取自每路径 isCompleted 求和。 */}
          <div className="mt-1 flex flex-col gap-1.5">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>学习进度</span>
              <span>
                已完成 <span className="font-medium text-foreground">{completedPaths}</span> / {pathCount} 条路径
              </span>
            </div>
            <Progress value={progressPct} className="h-1.5 w-full max-w-xs" />
          </div>
        </div>

        <div className="relative hidden size-24 shrink-0 sm:block" aria-hidden>
          <div className="absolute inset-0 rounded-3xl bg-primary/10" />
          <div className="absolute inset-0 flex items-center justify-center">
            <GraduationCap className="size-10 text-primary" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
