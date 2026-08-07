import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server';

// spec: 题库列表 /problems 公开可读，仅 IDE 详情页 /problems/:id 要求登录
const isProtected = createRouteMatcher(['/problems/:id']);

export default clerkMiddleware(async (auth, req) => {
  if (isProtected(req)) await auth.protect();
});

export const config = {
  matcher: ['/((?!.*\\..*|_next).*)', '/', '/(api|trpc)(.*)'],
};
