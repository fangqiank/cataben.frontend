'use client';

import { useLearningPaths } from '@/lib/hooks/useLearningPaths';
import { PathCard } from '@/components/learning-paths/PathCard';
import { PathsHero } from '@/components/learning-paths/PathsHero';
import { Skeleton } from '@/components/ui/skeleton';

/** 学习路径列表页（接 GET /api/learningpath）。 */
export default function LearningPathsPage() {
  const { data, isLoading, isError } = useLearningPaths();

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
      <PathsHero paths={data ?? []} />

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-44" />
          ))}
        </div>
      ) : isError || !data || data.length === 0 ? (
        <p className="text-sm text-muted-foreground">暂无学习路径。</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data.map((p) => (
            <PathCard key={p.id} path={p} />
          ))}
        </div>
      )}
    </main>
  );
}
