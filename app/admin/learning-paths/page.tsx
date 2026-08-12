'use client';

import { useRouter } from 'next/navigation';
import { MoreHorizontal, Pencil, Trash2, Plus } from 'lucide-react';
import { useAdminLearningPaths, useDeleteLearningPath } from '@/lib/hooks/useAdmin';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import type { AdminLearningPathDto } from '@/lib/api/types';

/** 学习路径列表：Table + 新建 + 行操作（编辑/删除）。 */
export default function AdminLearningPathsPage() {
  const router = useRouter();
  const { data, isPending, isError } = useAdminLearningPaths();
  const del = useDeleteLearningPath();

  const onDelete = (p: AdminLearningPathDto) => {
    if (window.confirm(`确定删除学习路径「${p.name}」？关联题目将被解除归属（不会删除题目）。`))
      del.mutate(p.id);
  };

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">学习路径</h1>
          <p className="mt-1 text-sm text-muted-foreground">共 {data?.length ?? 0} 条</p>
        </div>
        <Button onClick={() => router.push('/admin/learning-paths/new')}>
          <Plus className="size-4" />
          新建路径
        </Button>
      </div>

      <div className="rounded-lg border border-border bg-card">
        {isPending ? (
          <div className="space-y-2 p-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-9 w-full" />
            ))}
          </div>
        ) : isError ? (
          <p className="p-6 text-sm text-muted-foreground">加载失败，请稍后重试。</p>
        ) : (data?.length ?? 0) === 0 ? (
          <p className="p-6 text-sm text-muted-foreground">暂无学习路径。</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>名称</TableHead>
                <TableHead>级别</TableHead>
                <TableHead>题目数</TableHead>
                <TableHead>排序</TableHead>
                <TableHead>状态</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data!.map((p) => (
                <TableRow key={p.id}>
                  <TableCell className="font-medium text-foreground">
                    {p.icon ? <span className="mr-1.5">{p.icon}</span> : null}
                    {p.name}
                  </TableCell>
                  <TableCell className="text-muted-foreground">{p.level}</TableCell>
                  <TableCell className="text-muted-foreground">{p.challenges.length}</TableCell>
                  <TableCell className="text-muted-foreground">{p.order}</TableCell>
                  <TableCell>
                    {p.isPublished ? (
                      <span className="rounded bg-primary/15 px-2 py-0.5 text-xs font-medium text-primary">已发布</span>
                    ) : (
                      <span className="rounded bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">草稿</span>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                          <MoreHorizontal className="size-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => router.push(`/admin/learning-paths/${p.id}`)}>
                          <Pencil className="size-4" />
                          编辑
                        </DropdownMenuItem>
                        <DropdownMenuItem className="text-destructive" onClick={() => onDelete(p)}>
                          <Trash2 className="size-4" />
                          删除
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>
    </main>
  );
}
