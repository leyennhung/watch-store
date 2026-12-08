
'use client';

import {
  useEffect,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react';

import { usePathname, useRouter } from 'next/navigation';

import AdminSidebar from './AdminSidebar';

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
    <div className="admin-shell flex min-h-screen bg-[#faf7f0]">
      <AdminSidebar
        open={open}
        onClose={() => setOpen(false)}
        nav={visibleNav}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <main className="flex-1 p-4 md:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
