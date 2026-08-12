import { Check } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import type { AchievementWallItem } from '@/lib/api/types';

function formatDate(iso?: string | null): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

const ratio = (a: AchievementWallItem) =>
  a.requiredProgress > 0 ? Math.min(1, a.progress / a.requiredProgress) : a.isCompleted ? 1 : 0;

/**
 * 单张成就卡（横排，极简）：图标 + 标题/状态 + 简介 + 进度条。
 * 锁定与解锁同款样式（不置灰、无锁角标），仅靠进度条与「已解锁」标记区分。
 */
export function AchievementCard({ item }: { item: AchievementWallItem }) {
  const date = formatDate(item.completedAt ?? item.unlockedAt);

  return (
    <Card className="flex h-full items-start gap-3 p-4">
      <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-muted text-2xl">
        <span aria-hidden>{item.icon || '🏆'}</span>
      </span>

      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <h3 className="truncate text-sm font-semibold text-foreground">{item.name}</h3>
          {item.isCompleted ? (
            <span className="flex shrink-0 items-center gap-1 text-xs font-medium text-primary">
              <Check className="size-3.5" /> 已解锁
            </span>
          ) : null}
        </div>

        <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">{item.description}</p>

        <div className="mt-2">
          {item.isCompleted ? (
            date ? (
              <p className="text-[11px] tabular-nums text-muted-foreground">解锁于 {date}</p>
            ) : null
          ) : (
            <div className="space-y-1">
              <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                <span>进度</span>
                <span className="tabular-nums">
                  {item.progress}/{item.requiredProgress}
                </span>
              </div>
              <Progress value={ratio(item) * 100} className="h-1.5" />
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}
