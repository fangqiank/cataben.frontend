import { auth } from '@clerk/nextjs/server';
import { AdminArea } from './AdminArea';

// 资源级鉴权：服务端先硬挡未登录（同 /dashboard 的做法）。登录后的角色判定
// （me.role === 'Admin'）交给客户端 AdminArea——后端 [CustomAuthorize(UserRole.Admin)]
// 才是真正的安全边界，前端门只负责 UX。
export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await auth.protect();
  return <AdminArea>{children}</AdminArea>;
}
