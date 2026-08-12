'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Code,
  GraduationCap,
  Activity,
  Trophy,
  ListOrdered,
  Gift,
  Sparkles,
  CreditCard,
  ShieldCheck,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Logo } from './Logo';
import { useCurrentUser } from '@/lib/hooks/useCurrentUser';

type LucideIcon = React.ComponentType<{ className?: string }>;

type NavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
  /** exact = 仅当前路由命中；prefix = 含子路由（/problems/[id] 等）命中。 */
  match: 'exact' | 'prefix';
};

/** 侧栏导航项：保留 Cataben 现有全部路由入口。 */
const NAV_ITEMS: NavItem[] = [
  { label: '概览', href: '/dashboard', icon: LayoutDashboard, match: 'exact' },
  { label: 'Playground', href: '/problems', icon: Code, match: 'prefix' },
  { label: '学习路径', href: '/learning-paths', icon: GraduationCap, match: 'prefix' },
  { label: '动态', href: '/activity', icon: Activity, match: 'exact' },
  { label: '成就', href: '/achievements', icon: Trophy, match: 'prefix' },
  { label: '排行榜', href: '/leaderboard', icon: ListOrdered, match: 'exact' },
  { label: '奖励', href: '/rewards', icon: Gift, match: 'exact' },
  { label: '会员', href: '/membership', icon: Sparkles, match: 'exact' },
  { label: '账户与账单', href: '/account', icon: CreditCard, match: 'prefix' },
];

function isActive(pathname: string, item: NavItem): boolean {
  if (item.match === 'prefix') {
    return pathname === item.href || pathname.startsWith(`${item.href}/`);
  }
  return pathname === item.href;
}

/**
 * 侧栏内部内容（brand + nav）。桌面 aside 与移动端抽屉共用本组件；
 * onNavigate 用于移动端点击导航项后关闭抽屉（桌面传入不调用）。
 */
export function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const { data: me } = useCurrentUser();
  // 管理后台入口仅对 Admin 角色可见（前端 UX 门；后端 [CustomAuthorize] 才是安全边界）。
  const items: NavItem[] =
    me?.role === 'Admin'
      ? [...NAV_ITEMS, { label: '管理后台', href: '/admin', icon: ShieldCheck, match: 'prefix' }]
      : NAV_ITEMS;
  return (
    <div className="flex h-full flex-col">
      <div className="flex h-14 shrink-0 items-center px-5">
        <Link
          href="/dashboard"
          onClick={onNavigate}
          className="flex items-center gap-2 text-lg font-bold text-primary"
        >
          <Logo className="h-7 w-7" />
          <span>Cataben</span>
        </Link>
      </div>
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-2">
        {items.map((item) => {
          const active = isActive(pathname, item);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
                active
                  ? 'bg-primary/10 text-primary'
                  : 'text-foreground hover:bg-muted hover:text-primary',
              )}
            >
              <Icon className="size-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

/** 桌面侧栏：lg+ 持续可见，sticky 全高。 */
export function Sidebar() {
  return (
    <aside className="sticky top-0 hidden h-screen w-56 shrink-0 border-r border-border bg-card lg:block">
      <SidebarNav />
    </aside>
  );
}
