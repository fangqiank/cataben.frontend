'use client';

import { Award } from 'lucide-react';
import { useUserAchievements } from '@/lib/hooks/useDashboard';
import type { UserAchievementDto } from '@/lib/api/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';

const ratio = (a: UserAchievementDto) =>
  a.requiredProgress > 0 ? a.progress / a.requiredProgress : a.progress > 0 ? 1 : 0;

export function AchievementSection() {
  const { data, isLoading, isError } = useUserAchievements();

  const unlocked = data?.filter((a) => a.isCompleted) ?? [];
  const inProgress = (data?.filter((a) => !a.isCompleted) ?? [])
    .slice()
    .sort((a, b) => ratio(b) - ratio(a))
    .slice(0, 4);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span className="flex items-center gap-2">
            <Award className="size-4 text-warning" /> 成就
          </span>
          {data && <span className="text-sm font-normal text-muted-foreground">已解锁 {unlocked.length}</span>}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-3">
            {[0, 1, 2].map((i) => (
              <Skeleton key={i} className="h-10 w-full" />
            ))}
          </div>
        ) : isError ? (
          <p className="text-sm text-danger">成就加载失败。</p>
        ) : !data || data.length === 0 ? (
          <p className="text-sm text-muted-foreground">暂无成就数据，完成题目即可解锁。</p>
        ) : (
          <div className="space-y-3">
            {inProgress.length > 0 ? (
              inProgress.map((a) => (
                <div key={a.id}>
                  <div className="mb-1 flex items-center justify-between text-sm">
                    <span className="flex min-w-0 items-center gap-2">
                      <span aria-hidden>{a.icon || '🏆'}</span>
                      <span className="truncate font-medium text-foreground">{a.name}</span>
                    </span>
                    <span className="ml-2 shrink-0 text-xs text-muted-foreground tabular-nums">
                      {a.progress}/{a.requiredProgress}
                    </span>
                  </div>
                  <Progress value={Math.min(100, ratio(a) * 100)} />
                </div>
              ))
            ) : (
              <p className="text-sm text-muted-foreground">暂无进行中的成就，继续保持！</p>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
