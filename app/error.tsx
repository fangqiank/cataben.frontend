'use client';

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="flex-1 flex items-center justify-center p-10">
      <div className="text-center space-y-3">
        <h2 className="text-lg font-semibold text-danger">出错了</h2>
        <p className="text-sm text-muted">页面发生意外错误。</p>
        <button onClick={reset} className="px-3 py-1.5 rounded bg-brand text-white hover:bg-brand-dark">重试</button>
      </div>
    </main>
  );
}
