'use client';

import { useChallenges } from '@/lib/hooks/useChallenges';
import { ChallengeTable } from '@/components/challenge/ChallengeTable';

export default function ProblemsPage() {
  const { data, isLoading, isError, refetch } = useChallenges();
  return (
    <main className="flex-1 mx-auto w-full max-w-5xl px-4 py-6">
      <h1 className="text-xl font-semibold mb-4">题库</h1>
      {isLoading && <p className="text-muted">加载中…</p>}
      {isError && (
        <p className="text-danger">加载失败。<button className="underline" onClick={() => refetch()}>重试</button></p>
      )}
      {data && (data.length ? <ChallengeTable challenges={data} /> : <p className="text-muted">暂无题目。</p>)}
    </main>
  );
}
