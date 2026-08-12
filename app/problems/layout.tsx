import { auth } from '@clerk/nextjs/server';

// 资源级鉴权：在服务端保护整个 /problems 子树，替代此前 proxy.ts 中基于
// createRouteMatcher 的路径匹配。未登录的页面（document）请求会被重定向到登录页，
// 其余未授权请求按 Clerk 约定返回 401/404。页面本身是 Client Component 没关系——
// 布局是 Server Component，渲染子页面前会先在服务端完成鉴权。
export default async function ProblemsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await auth.protect();
  return <>{children}</>;
}
