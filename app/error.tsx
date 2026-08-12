'use client';

import { Button } from '@/components/ui/button';

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="flex flex-1 items-center justify-center p-10">
      <div className="space-y-3 text-center">
        <h2 className="text-lg font-semibold text-danger">出错了</h2>
        <p className="text-sm text-muted-foreground">页面发生意外错误。</p>
        <Button size="sm" onClick={reset}>重试</Button>
      </div>
    </main>
  );
}
