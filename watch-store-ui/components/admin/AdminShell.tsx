
'use client';

import {
  useEffect,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react';

import { usePathname, useRouter } from 'next/navigation';
import { Menu } from 'lucide-react';

import AdminSidebar from './AdminSidebar';
import typography from './AdminTypography.module.css';

import {
  filterAdminNav,
  canAccessAdminRoute,
  getAdminHomePath,
} from '@/config/admin-access';

import {
  getAuthUserSnapshot,
  parseAuthUserSnapshot,
  subscribeAuthUser,
} from '@/lib/auth/user-storage';

export default function AdminShell({
  children,
}: {
  children: ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();

  const [open, setOpen] = useState(false);

  /**
   * Theo dõi thông tin user trong sessionStorage.
   */
  const userSnapshot = useSyncExternalStore(
    subscribeAuthUser,
    getAuthUserSnapshot,
    () => null,
  );

  const user = parseAuthUserSnapshot(userSnapshot);

  const roles = user?.roles ?? [];
  const permissions = user?.permissions ?? [];

  /**
   * Lọc menu theo quyền của user.
   */
  const visibleNav = filterAdminNav(
    roles,
    permissions,
  );

  /**
   * Xử lý điều hướng khi:
   * - Chưa đăng nhập.
   * - Truy cập /admin nhưng không có quyền dashboard.
   */
  useEffect(() => {
     if (userSnapshot === null) return;
   // chưa đăng nhập, điều hướng về login
    if (!user) {
      router.replace(
        `/login?next=${encodeURIComponent(pathname)}`,
      );
      return;
    }
// truy cập route gốc
    if (pathname === '/admin') {
      router.replace(
        getAdminHomePath(roles, permissions),
      );
    }
  }, [
    userSnapshot,
    user,
    pathname,
    router,
    roles,
    permissions,
  ]);

  /**
   * Trong lúc chờ kiểm tra user, không hiển thị nội dung admin.
   */
  if (userSnapshot === null || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#faf7f0]">
        <p className="text-sm text-gray-500">
          Đang kiểm tra quyền truy cập...
        </p>
      </div>
    );
  }

  /**
   * Kiểm tra quyền truy cập route hiện tại.
   */
  const hasAccess = canAccessAdminRoute(
    pathname,
    roles,
    permissions,
  );

  if (!hasAccess) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#faf7f0] p-6">
        <div className="max-w-md text-center">
          <h1 className="text-2xl font-semibold text-gray-900">
            Không có quyền truy cập
          </h1>

          <p className="mt-3 text-sm text-gray-600">
            Tài khoản của bạn không có quyền truy cập trang này.
          </p>

          <button
            onClick={() => router.back()}
            className="mt-6 rounded-lg bg-[#0b1730] px-5 py-2.5 text-sm font-medium text-white"
          >
            Quay lại
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-shell flex min-h-screen bg-[#faf7f0] [--admin-toolbar-height:2.75rem] lg:[--admin-toolbar-height:0px]">
      <AdminSidebar
        open={open}
        onClose={() => setOpen(false)}
        nav={visibleNav}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="sticky top-[var(--site-header-height,4rem)] z-10 flex h-11 shrink-0 items-center border-b border-stone-200 bg-[#faf7f0] px-4 lg:hidden">
          <button
            type="button"
            aria-controls="admin-sidebar"
            aria-expanded={open}
            onClick={() => setOpen((current) => !current)}
            className="inline-flex h-8 items-center gap-2 rounded-lg border border-stone-200 bg-white px-3 text-xs font-semibold text-[#0f1f3d] hover:bg-stone-100"
          >
            <Menu size={16} aria-hidden="true" />
            Menu
          </button>
        </div>
        <main className={`flex-1 p-4 md:p-8 ${pathname === '/admin/consultants' ? '' : typography.content}`}>
          {children}
        </main>
      </div>
    </div>
  );
}
