'use client';

import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { LearningPathForm } from '@/components/admin/LearningPathForm';
import { useAdminLearningPathDetail, useUpdateLearningPath } from '@/lib/hooks/useAdmin';
import { Skeleton } from '@/components/ui/skeleton';
import type { AdminLearningPathDto, LearningPathWriteDto } from '@/lib/api/types';

function toWrite(p: AdminLearningPathDto): LearningPathWriteDto {
  return {
    name: p.name,
    description: p.description,
    level: p.level,
    icon: p.icon,
    coverImage: p.coverImage,
    xpReward: p.xpReward,
    gemReward: p.gemReward,
    order: p.order,
    isPublished: p.isPublished,
    challenges: p.challenges.map((c) => ({ id: c.id, order: c.orderInPath })),
  };
}

/** 编辑学习路径：用单条端点（含关联题目）渲染表单。 */
export default function EditLearningPathPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { data, isPending } = useAdminLearningPathDetail(params.id);
  const update = useUpdateLearningPath();

  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8">
      <div className="mb-5">
        <Link href="/admin/learning-paths" className="text-sm text-muted-foreground hover:text-primary">
          ← 返回路径列表
        </Link>
        <h1 className="mt-1 text-2xl font-bold text-foreground">编辑学习路径</h1>
      </div>
      {isPending ? (
        <Skeleton className="h-96 w-full" />
      ) : !data ? (
        <p className="text-sm text-muted-foreground">未找到该学习路径。</p>
      ) : (
        <LearningPathForm
          key={data.id}
          initial={toWrite(data)}
          submitting={update.isPending}
          submitLabel="保存修改"
          onSubmit={(body) =>
            update.mutate(
              { id: data.id, body },
              { onSuccess: () => router.push('/admin/learning-paths') },
            )
          }
        />
      )}
    </main>
  );
}
