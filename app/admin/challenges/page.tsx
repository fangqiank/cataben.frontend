'use client';

import { useRouter } from 'next/navigation';
import { MoreHorizontal, Pencil, Trash2, Plus } from 'lucide-react';
import { useAdminChallenges, useDeleteChallenge } from '@/lib/hooks/useAdmin';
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
import { DifficultyBadge } from '@/components/challenge/DifficultyBadge';
import type { AdminChallengeDto, ChallengeType } from '@/lib/api/types';

const TYPE_LABEL: Record<ChallengeType, string> = {
  Algorithm: '算法',
  Database: '数据库',
  Sql: 'SQL',
  Architecture: '架构',
  Refactoring: '重构',
  Security: '安全',
  Testing: '测试',
  DesignPrinciples: '设计原则',
};

/** 管理后台题目列表：Table + 新建 + 行操作（编辑/删除）。 */
export default function AdminChallengesPage() {
  const router = useRouter();
  const { data, isPending, isError } = useAdminChallenges();
  const del = useDeleteChallenge();

  const onDelete = (c: AdminChallengeDto) => {
    if (window.confirm(`确定删除题目「${c.title}」？此操作不可撤销。`)) del.mutate(c.id);
  };

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">挑战题目</h1>
          <p className="mt-1 text-sm text-muted-foreground">共 {data?.length ?? 0} 道</p>
        </div>
        <Button onClick={() => router.push('/admin/challenges/new')}>
          <Plus className="size-4" />
          新建题目
        </Button>
      </div>

      <div className="rounded-lg border border-border bg-card">
        {isPending ? (
          <div className="space-y-2 p-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-9 w-full" />
            ))}
          </div>
        ) : isError ? (
          <p className="p-6 text-sm text-muted-foreground">加载失败，请稍后重试。</p>
        ) : (data?.length ?? 0) === 0 ? (
          <p className="p-6 text-sm text-muted-foreground">暂无题目，点击右上「新建题目」创建。</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>标题</TableHead>
                <TableHead>难度</TableHead>
                <TableHead>类型</TableHead>
                <TableHead>分类</TableHead>
                <TableHead>状态</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data!.map((c) => (
                <TableRow key={c.id}>
                  <TableCell className="font-medium text-foreground">{c.title}</TableCell>
                  <TableCell>
                    <DifficultyBadge difficulty={c.difficulty} />
                  </TableCell>
                  <TableCell className="text-muted-foreground">{TYPE_LABEL[c.type] ?? c.type}</TableCell>
                  <TableCell className="text-muted-foreground">{c.category}</TableCell>
                  <TableCell>
                    {c.isActive ? (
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
                        <DropdownMenuItem onClick={() => router.push(`/admin/challenges/${c.id}`)}>
                          <Pencil className="size-4" />
                          编辑
                        </DropdownMenuItem>
                        <DropdownMenuItem className="text-destructive" onClick={() => onDelete(c)}>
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
