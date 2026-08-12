'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useChallenges } from '@/lib/hooks/useChallenges';

/**
 * /problems 现为极简重定向——列表已内联进 /problems/[id] 的左栏，
 * 这里直接跳到第一个题目，使「题库」入口照常落地三栏页。
 */
export default function ProblemsRedirect() {
  const router = useRouter();
  const { data, isError } = useChallenges();

  useEffect(() => {
    if (data && data.length > 0) {
      router.replace(`/problems/${data[0].id}`);
    }
  }, [data, router]);

  if (isError) {
    return (
      <main className="flex flex-1 items-center justify-center p-6 text-sm text-danger">
        题目加载失败，请稍后重试。
      </main>
    );
  }

  if (data && data.length === 0) {
    return (
      <main className="flex flex-1 items-center justify-center p-6 text-sm text-muted-foreground">
        暂无题目。
      </main>
    );
  }

  return (
    <main className="flex flex-1 items-center justify-center p-6 text-sm text-muted-foreground">
      跳转中…
    </main>
  );
}
