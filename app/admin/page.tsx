'use client';

import Link from 'next/link';
import { Code, GraduationCap, ListTodo, Trophy, Gift, type LucideIcon } from 'lucide-react';
import {
  useAdminAchievements,
  useAdminChallenges,
  useAdminLearningPaths,
  useAdminQuests,
  useAdminRewards,
} from '@/lib/hooks/useAdmin';

function CountCard({
  icon: Icon,
  label,
  count,
  loading,
  href,
}: {
  icon: LucideIcon;
  label: string;
  count?: number;
  loading: boolean;
  href: string;
}) {
  return (
    <Link
      href={href}
      className="block rounded-lg border border-border bg-card p-5 transition-colors hover:border-primary/40 hover:bg-accent/40"
    >
      <div className="flex items-center justify-between">
        <span className="flex size-9 items-center justify-center rounded-md bg-primary/10 text-primary">
          <Icon className="size-5" />
        </span>
        <span className="text-3xl font-bold text-foreground">{loading ? '…' : count ?? 0}</span>
      </div>
      <p className="mt-3 text-sm font-medium text-foreground">{label}</p>
    </Link>
  );
}

/** 管理后台概览：5 张计数卡（WP Dashboard 风），点进对应列表。 */
export default function AdminOverviewPage() {
  const challenges = useAdminChallenges();
  const paths = useAdminLearningPaths();
  const quests = useAdminQuests();
  const achievements = useAdminAchievements();
  const rewards = useAdminRewards();

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">管理后台</h1>
        <p className="mt-1 text-sm text-muted-foreground">管理题库、学习路径、任务、成就与奖励内容。</p>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <CountCard icon={Code} label="挑战题目" count={challenges.data?.length} loading={challenges.isPending} href="/admin/challenges" />
        <CountCard icon={GraduationCap} label="学习路径" count={paths.data?.length} loading={paths.isPending} href="/admin/learning-paths" />
        <CountCard icon={ListTodo} label="任务" count={quests.data?.length} loading={quests.isPending} href="/admin/quests" />
        <CountCard icon={Trophy} label="成就" count={achievements.data?.length} loading={achievements.isPending} href="/admin/achievements" />
        <CountCard icon={Gift} label="奖励" count={rewards.data?.length} loading={rewards.isPending} href="/admin/rewards" />
      </div>
    </main>
  );
}
