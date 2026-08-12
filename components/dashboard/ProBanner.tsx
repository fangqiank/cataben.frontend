import Link from 'next/link';
import { Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';

/** 纯前端静态营销横幅（绿调、无橙色、无后端）。点击跳转 /membership。 */
export function ProBanner() {
  return (
    <div className="flex flex-col items-start gap-3 rounded-xl border border-primary/20 bg-gradient-to-r from-primary/10 via-primary/5 to-transparent p-5 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-3">
        <span className="flex size-10 items-center justify-center rounded-xl bg-primary/15 text-primary">
          <Sparkles className="size-5" />
        </span>
        <div>
          <h3 className="text-sm font-semibold text-foreground">升级 Pro，解锁全部内容</h3>
          <p className="text-xs text-muted-foreground">无限挑战、专属学习路径、深度分析报告。</p>
        </div>
      </div>
      <Button size="sm" asChild className="shrink-0">
        <Link href="/membership">了解详情</Link>
      </Button>
    </div>
  );
}
