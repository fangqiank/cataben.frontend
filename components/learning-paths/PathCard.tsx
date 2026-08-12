import Link from 'next/link';
import { ArrowRight, BookOpen, Gem, Zap } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { LearningPathDto } from '@/lib/api/types';

/** 学习路径列表卡片。 */
export function PathCard({ path }: { path: LearningPathDto }) {
  return (
    <Card className="group flex flex-col transition-shadow hover:shadow-md">
      <CardContent className="flex flex-1 flex-col gap-3">
        <div className="flex items-start justify-between">
          <span className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-xl text-primary">
            {path.icon ?? <BookOpen className="size-5" />}
          </span>
          <Badge variant="secondary">{path.level}</Badge>
        </div>

        <div>
          <h3 className="text-lg font-semibold text-foreground">{path.name}</h3>
          <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{path.description}</p>
        </div>

        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <span>{path.challengeCount} 题</span>
          <span className="flex items-center gap-0.5">
            <Zap className="size-3 text-primary" />
            {path.xpReward}
          </span>
          <span className="flex items-center gap-0.5">
            <Gem className="size-3 text-warning" />
            {path.gemReward}
          </span>
        </div>

        <Link
          href={`/learning-paths/${path.id}`}
          className="mt-auto inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
        >
          开始学习
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </CardContent>
    </Card>
  );
}
