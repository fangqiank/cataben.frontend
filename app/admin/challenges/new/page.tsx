'use client';

import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ChallengeForm, EMPTY_CHALLENGE } from '@/components/admin/ChallengeForm';
import { useCreateChallenge } from '@/lib/hooks/useAdmin';

/** 新建题目：完整表单（编辑器 + 动态测试用例/提示）。 */
export default function NewChallengePage() {
  const router = useRouter();
  const create = useCreateChallenge();

  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8">
      <div className="mb-5">
        <Link href="/admin/challenges" className="text-sm text-muted-foreground hover:text-primary">
          ← 返回题目列表
        </Link>
        <h1 className="mt-1 text-2xl font-bold text-foreground">新建题目</h1>
      </div>
      <ChallengeForm
        initial={EMPTY_CHALLENGE}
        submitting={create.isPending}
        submitLabel="创建题目"
        onSubmit={(body) =>
          create.mutate(body, { onSuccess: () => router.push('/admin/challenges') })
        }
      />
    </main>
  );
}
