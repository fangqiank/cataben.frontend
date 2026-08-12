'use client';

import Link from 'next/link';
import { usePathname, redirect } from 'next/navigation';
import { useCurrentUser } from '@/lib/hooks/useCurrentUser';
import { cn } from '@/lib/utils';

type AdminNavItem = { label: string; href: string; match: 'exact' | 'prefix' };

/** 管理后台二级导航：横向 tab，active 用 pathname 前缀判定（沿用 Sidebar 的 isActive 思路）。 */
const ADMIN_NAV: AdminNavItem[] = [
  { label: '概览', href: '/admin', match: 'exact' },
  { label: '挑战', href: '/admin/challenges', match: 'prefix' },
  { label: '学习路径', href: '/admin/learning-paths', match: 'prefix' },
  { label: '任务', href: '/admin/quests', match: 'exact' },
  { label: '成就', href: '/admin/achievements', match: 'exact' },
  { label: '奖励', href: '/admin/rewards', match: 'exact' },
];

function isActive(pathname: string, item: AdminNavItem): boolean {
  if (item.match === 'prefix') {
    return pathname === item.href || pathname.startsWith(`${item.href}/`);
  }
  return pathname === item.href;
}

/**
 * 客户端管理后台壳：① 校验 me.role === 'Admin'，否则回 /dashboard；② 渲染二级导航。
 * 注意：前端门只是 UX——真正的鉴权边界在后端 [CustomAuthorize(UserRole.Admin)]，
 * 非 admin 即便进到 /admin 页面，所有 /api/admin/* 仍会 403。
 */
export function AdminArea({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { data: me, isLoading } = useCurrentUser();

  // 加载中或尚无用户行：渲染骨架，避免角色未知时误判 redirect 或闪烁受保护内容。
  if (isLoading || !me) {
    return (
      <div className="flex h-full items-center justify-center py-20 text-sm text-muted-foreground">
        正在校验管理员权限…
      </div>
    );
  }

  if (me.role !== 'Admin') {
    redirect('/dashboard');
  }

  return (
    <div className="flex h-full flex-col">
      <nav className="flex h-11 items-center gap-1 border-b border-border bg-card px-4">
        {ADMIN_NAV.map((item) => {
          const active = isActive(pathname, item);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'rounded-md px-3 py-1.5 text-sm font-medium transition-colors',
                active
                  ? 'bg-primary/10 text-primary'
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground',
              )}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="flex-1">{children}</div>
    </div>
  );
}
