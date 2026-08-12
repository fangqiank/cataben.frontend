'use client';

import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { LearningPathForm, EMPTY_LEARNING_PATH } from '@/components/admin/LearningPathForm';
import { useCreateLearningPath } from '@/lib/hooks/useAdmin';

/** 新建学习路径。 */
export default function NewLearningPathPage() {
  const router = useRouter();
  const create = useCreateLearningPath();

  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8">
      <div className="mb-5">
        <Link href="/admin/learning-paths" className="text-sm text-muted-foreground hover:text-primary">
          ← 返回路径列表
        </Link>
        <h1 className="mt-1 text-2xl font-bold text-foreground">新建学习路径</h1>
      </div>
      <LearningPathForm
        initial={EMPTY_LEARNING_PATH}
        submitting={create.isPending}
        submitLabel="创建路径"
        onSubmit={(body) =>
          create.mutate(body, { onSuccess: () => router.push('/admin/learning-paths') })
        }
      />
    </main>
  );
}
