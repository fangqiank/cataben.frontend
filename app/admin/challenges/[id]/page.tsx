'use client';

import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ChallengeForm } from '@/components/admin/ChallengeForm';
import { useAdminChallenges, useUpdateChallenge } from '@/lib/hooks/useAdmin';
import { Skeleton } from '@/components/ui/skeleton';
import type { AdminChallengeDto, ChallengeWriteDto } from '@/lib/api/types';

function toWrite(c: AdminChallengeDto): ChallengeWriteDto {
  return {
    title: c.title,
    description: c.description,
    type: c.type,
    difficulty: c.difficulty,
    category: c.category,
    initialCode: c.initialCode,
    solutionCode: c.solutionCode,
    xpReward: c.xpReward,
    gemReward: c.gemReward,
    timeLimitSeconds: c.timeLimitSeconds,
    memoryLimitMb: c.memoryLimitMb,
    isActive: c.isActive,
    testCases: c.testCases,
    hints: c.hints,
    learningPathId: c.learningPathId ?? null,
  };
}

/** 编辑题目：从列表行读取（列表端点已含全字段），渲染完整表单。 */
export default function EditChallengePage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { data, isPending } = useAdminChallenges();
  const update = useUpdateChallenge();
  const challenge = data?.find((c) => c.id === params.id);

  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8">
      <div className="mb-5">
        <Link href="/admin/challenges" className="text-sm text-muted-foreground hover:text-primary">
          ← 返回题目列表
        </Link>
        <h1 className="mt-1 text-2xl font-bold text-foreground">编辑题目</h1>
      </div>
      {isPending ? (
        <Skeleton className="h-96 w-full" />
      ) : !challenge ? (
        <p className="text-sm text-muted-foreground">未找到该题目，可能已被删除。</p>
      ) : (
        <ChallengeForm
          key={challenge.id}
          initial={toWrite(challenge)}
          submitting={update.isPending}
          submitLabel="保存修改"
          onSubmit={(body) =>
            update.mutate(
              { id: challenge.id, body },
              { onSuccess: () => router.push('/admin/challenges') },
            )
          }
        />
      )}
    </main>
  );
}
