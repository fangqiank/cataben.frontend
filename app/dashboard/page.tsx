'use client';

import { ProfileStrip } from '@/components/dashboard/ProfileStrip';
import { ActivityCalendar } from '@/components/dashboard/ActivityCalendar';
import { DailyChallengeCard } from '@/components/dashboard/DailyChallengeCard';
import { QuestsCard } from '@/components/dashboard/QuestsCard';
import { LeaderboardCard } from '@/components/dashboard/LeaderboardCard';
import { ProBanner } from '@/components/dashboard/ProBanner';

export default function DashboardPage() {
  // 对齐 app.katabench.com 的 dashboard 布局：6 区块自上而下纵列，中部 Quests/Leaderboard 两栏。
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 space-y-4 px-4 py-6">
      <ProfileStrip />
      <ActivityCalendar />
      <DailyChallengeCard />
      <div className="grid gap-4 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <QuestsCard />
        </div>
        <div className="lg:col-span-2">
          <LeaderboardCard />
        </div>
      </div>
      <ProBanner />
    </main>
  );
}
