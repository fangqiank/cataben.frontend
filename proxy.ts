import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server';

// 整个 /problems 子树要求登录（acceptance 阶段改：题库列表也纳入保护）
const isProtected = createRouteMatcher(['/problems(.*)']);

export default clerkMiddleware(async (auth, req) => {
  if (isProtected(req)) await auth.protect();
});

export const config = {
  matcher: ['/((?!.*\\..*|_next).*)', '/', '/(api|trpc)(.*)'],
};
