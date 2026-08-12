'use client';

import { usePathname } from 'next/navigation';
import { useUser, UserButton, SignInButton } from '@clerk/nextjs';
import { Gem, Zap, Flame, Menu, LayoutDashboard } from 'lucide-react';
import { useCurrentUser } from '@/lib/hooks/useCurrentUser';
import { Button } from '@/components/ui/button';

type RouteTitle = { href: string; title: string; match: 'exact' | 'prefix' };

/** 顶栏页标题来源；按路由前缀派生，前缀更长者优先（避免 /problems 被 / 覆盖）。 */
const ROUTE_TITLES: RouteTitle[] = [
  { href: '/dashboard', title: '概览', match: 'prefix' },
  { href: '/problems', title: 'Playground', match: 'prefix' },
  { href: '/learning-paths', title: '学习路径', match: 'prefix' },
  { href: '/activity', title: '动态', match: 'exact' },
  { href: '/achievements', title: '成就', match: 'prefix' },
  { href: '/leaderboard', title: '排行榜', match: 'exact' },
  { href: '/rewards', title: '奖励', match: 'exact' },
  { href: '/membership', title: '会员', match: 'exact' },
  { href: '/account', title: '账户与账单', match: 'prefix' },
  { href: '/admin', title: '管理后台', match: 'prefix' },
];

function resolveTitle(pathname: string): string {
  const hit = [...ROUTE_TITLES]
    .sort((a, b) => b.href.length - a.href.length)
    .find((r) =>
      r.match === 'prefix'
        ? pathname === r.href || pathname.startsWith(`${r.href}/`)
        : pathname === r.href,
    );
  return hit?.title ?? '';
}

/**
 * 主区细顶栏：左 = 移动端汉堡（<lg）+ 页标题；右 = Lv/XP/连续/宝石 chips + UserButton。
 * chips 数据源与旧 TopNav 一致（useCurrentUser）；概览/账户已入侧栏，故 UserButton 菜单
 * 简化为 manageAccount + signOut。XP/连续/宝石在窄屏隐藏（sm+ 才显），Lv 始终保留。
 */
export function TopBar({ onMenuClick }: { onMenuClick?: () => void }) {
  const pathname = usePathname();
  const { isLoaded, isSignedIn } = useUser();
  const { data: me, isLoading } = useCurrentUser();
  const title = resolveTitle(pathname);

  return (
    <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b border-border bg-card/95 px-4 backdrop-blur">
      {onMenuClick ? (
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="打开菜单"
          className="-ml-1 inline-flex size-9 items-center justify-center rounded-md text-foreground hover:bg-muted lg:hidden"
        >
          <Menu className="size-5" />
        </button>
      ) : null}
      {title ? (
        <h1 className="truncate text-base font-semibold text-foreground">{title}</h1>
      ) : null}

      <div className="ml-auto flex items-center gap-4 text-sm">
        {isLoaded && isSignedIn ? (
          <>
            {isLoading ? (
              <span className="text-muted-foreground">…</span>
            ) : me ? (
              <>
                <span className="rounded bg-primary/10 px-2 py-0.5 font-medium text-primary">
                  Lv.{me.level}
                </span>
                <span className="hidden items-center gap-3 sm:flex">
                  <span className="flex items-center gap-1 text-muted-foreground" title="经验值">
                    <Zap className="h-3.5 w-3.5" />
                    {me.xp}
                  </span>
                  <span className="flex items-center gap-1 text-muted-foreground" title="连续打卡">
                    <Flame className="h-3.5 w-3.5 text-warning" />
                    {me.currentStreak}
                  </span>
                  <span className="flex items-center gap-1 text-muted-foreground" title="宝石">
                    <Gem className="h-3.5 w-3.5" />
                    {me.gems}
                  </span>
                </span>
              </>
            ) : null}
            <UserButton>
              <UserButton.MenuItems>
                <UserButton.Link
                  href="/dashboard"
                  label="概览"
                  labelIcon={<LayoutDashboard className="size-4" />}
                />
                <UserButton.Action label="manageAccount" />
                <UserButton.Action label="signOut" />
              </UserButton.MenuItems>
            </UserButton>
          </>
        ) : isLoaded && !isSignedIn ? (
          <SignInButton mode="modal">
            <Button size="sm">登录</Button>
          </SignInButton>
        ) : null}
      </div>
    </header>
  );
}
