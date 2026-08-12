'use client';

import { useUserActivity } from '@/lib/hooks/useDashboard';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

const MONTHS = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'];
const WEEKS = 53;
const ROW_LABELS = ['一', '', '', '三', '', '五', ''];

/** 按 count 分档返回格子背景（leetcode.cn 绿色梯度，浅→深）。 */
function levelClass(count: number): string {
  if (count <= 0) return 'bg-muted';
  if (count <= 2) return 'bg-primary/30';
  if (count <= 4) return 'bg-primary/50';
  if (count <= 6) return 'bg-primary/70';
  return 'bg-primary';
}

/** UTC yyyy-MM-dd key —— 按后端 UTC 日期分桶，不按浏览器时区重定位（否则格子会漂一天）。 */
function utcKey(d: Date): string {
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`;
}

export function ActivityCalendar() {
  const { data, isLoading, isError } = useUserActivity(365);
  const total = data?.days?.reduce((sum, d) => sum + d.count, 0) ?? 0;

  // 网格：以"今天所在周的周一"结尾，向前回退凑满 WEEKS 列。每列一周（周一→周日）。
  const today = new Date();
  const dow = (today.getUTCDay() + 6) % 7; // 0=Mon .. 6=Sun
  const thisMonday = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() - dow));
  const startMonday = new Date(thisMonday);
  startMonday.setUTCDate(thisMonday.getUTCDate() - (WEEKS - 1) * 7);

  const map = new Map<string, number>();
  for (const d of data?.days ?? []) map.set(d.date.slice(0, 10), d.count);

  const columns: Date[][] = [];
  for (let w = 0; w < WEEKS; w++) {
    const weekStart = new Date(startMonday);
    weekStart.setUTCDate(startMonday.getUTCDate() + w * 7);
    const days: Date[] = [];
    for (let i = 0; i < 7; i++) {
      const day = new Date(weekStart);
      day.setUTCDate(weekStart.getUTCDate() + i);
      days.push(day);
    }
    columns.push(days);
  }

  return (
    <div className="rounded-xl border bg-card p-4 sm:p-5">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-foreground">活跃日历（近一年）</h2>
        <span className="text-xs text-muted-foreground">共 {total.toLocaleString()} 次提交</span>
      </div>

      {isLoading ? (
        <Skeleton className="h-32 w-full" />
      ) : isError ? (
        <p className="py-8 text-center text-sm text-danger">日历加载失败。</p>
      ) : (
        <div className="overflow-x-auto">
          <div className="inline-flex flex-col gap-1">
            {/* 月份标签 */}
            <div className="flex gap-1 pl-7 text-[10px] leading-none text-muted-foreground">
              {columns.map((week, i) => {
                const first = week[0];
                const showLabel = i === 0 || first.getUTCMonth() !== columns[i - 1][0].getUTCMonth();
                return (
                  <div key={i} className="min-w-[11px]">
                    {showLabel ? MONTHS[first.getUTCMonth()] : ''}
                  </div>
                );
              })}
            </div>

            <div className="flex gap-1">
              {/* 行标：一/三/五，与 7 行格子逐行对齐 */}
              <div className="flex flex-col gap-1 pr-1 text-[10px] text-muted-foreground">
                {ROW_LABELS.map((t, i) => (
                  <span key={i} className="h-[11px] leading-[11px]">{t}</span>
                ))}
              </div>

              <div className="flex gap-1">
                {columns.map((week, wi) => (
                  <div key={wi} className="flex flex-col gap-1">
                    {week.map((day) => {
                      const key = utcKey(day);
                      const count = map.get(key) ?? 0;
                      const future = day.getTime() > today.getTime();
                      return (
                        <div
                          key={key}
                          title={`${count} 次 · ${key}`}
                          className={cn(
                            'size-[11px] rounded-[2px]',
                            future ? 'bg-transparent' : levelClass(count),
                          )}
                        />
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>

            {/* 图例 */}
            <div className="mt-2 flex items-center justify-end gap-1 text-[10px] text-muted-foreground">
              <span>少</span>
              <span className="size-[11px] rounded-[2px] bg-muted" />
              <span className="size-[11px] rounded-[2px] bg-primary/30" />
              <span className="size-[11px] rounded-[2px] bg-primary/50" />
              <span className="size-[11px] rounded-[2px] bg-primary/70" />
              <span className="size-[11px] rounded-[2px] bg-primary" />
              <span>多</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
