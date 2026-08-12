import { auth } from '@clerk/nextjs/server';

// 资源级鉴权：服务端保护整个 /dashboard 子树（同 /problems 的做法）。
// 应用壳（左侧 Sidebar + 细 TopBar）现由根 layout 的 AppShell 统一提供，
// 本布局只保留鉴权与透传。
export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await auth.protect();
  return <>{children}</>;
}
