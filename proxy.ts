import { clerkMiddleware } from '@clerk/nextjs/server';

// 鉴权已下沉到资源层：见 app/problems/layout.tsx 的 auth.protect()。
// clerkMiddleware 仍在匹配路由上运行以刷新 Clerk 会话状态，但不再做基于路径的鉴权
// （createRouteMatcher 已废弃：Server Function 按 id 调用、路径匹配可能与实际路由不一致，
//  详见 https://clerk.com/docs/guides/development/upgrading/upgrade-guides/migrate-from-create-route-matcher）。
export default clerkMiddleware();

export const config = {
  matcher: ['/((?!.*\\..*|_next).*)', '/', '/(api|trpc)(.*)'],
};
