'use client';

import { useState } from 'react';
import { usePathname } from 'next/navigation';
import { Sidebar, SidebarNav } from '@/components/layout/Sidebar';
import { TopBar } from '@/components/layout/TopBar';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet';

/**
 * 全局应用外壳：左侧固定 Sidebar（lg+）+ 移动端 Sheet 抽屉（<lg，汉堡触发）+
 * 主区细顶栏 + 页面内容。登录/注册页（(auth) 路由组）不渲染侧栏与顶栏，直接透传
 * （Clerk 自托管 UI 需全屏）。解题工作区 /problems/[id] 是例外：参照 Katabench
 * 截图全宽三栏、无站点全局侧栏——隐藏 Sidebar/抽屉/顶栏汉堡；其余页面照常带侧栏。
 * children 包一层 flex 列，使各页 <main className="flex-1"> 仍能正常撑满高度。
 */
export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  // 登录/注册页不带应用壳：Clerk 自托管 UI 需全屏居中，避免侧栏/顶栏干扰。
  if (
    pathname === '/sign-in' ||
    pathname.startsWith('/sign-in/') ||
    pathname === '/sign-up' ||
    pathname.startsWith('/sign-up/')
  ) {
    return <>{children}</>;
  }

  // 解题工作区：全宽，仅顶栏 + 三栏内容，无左侧站点导航（对齐 Katabench 截图）。
  // 注意用 '/problems/' 带斜杠前缀——'/problems' 本身是题库入口（极简重定向页），仍带侧栏。
  if (pathname.startsWith('/problems/')) {
    return (
      <div className="flex min-h-screen">
        <div className="flex min-w-0 flex-1 flex-col">
          <TopBar />
          <div className="flex flex-1 flex-col">{children}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen">
      <Sidebar />

      {/* 移动端侧栏抽屉；sr-only 标题满足 radix Dialog 的可访问性要求，视觉头部由 SidebarNav 的 brand 提供。 */}
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="w-64">
          <SheetHeader className="sr-only">
            <SheetTitle>导航</SheetTitle>
            <SheetDescription>主菜单</SheetDescription>
          </SheetHeader>
          <SidebarNav onNavigate={() => setMobileOpen(false)} />
        </SheetContent>
      </Sheet>

      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar onMenuClick={() => setMobileOpen(true)} />
        <div className="flex flex-1 flex-col">{children}</div>
      </div>
    </div>
  );
}
