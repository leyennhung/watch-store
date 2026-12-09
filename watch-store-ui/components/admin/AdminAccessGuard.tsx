'use client';

import {
  useEffect,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from 'react';

import { usePathname, useRouter } from 'next/navigation';

import {
  getAuthUserSnapshot,
  parseAuthUserSnapshot,
  subscribeAuthUser,
} from '@/lib/auth/user-storage';

import { canAccessAdminRoute } from '@/config/admin-access';

type Props = {
  children: ReactNode;
};

const subscribeToMount = () => () => {};

export default function AdminAccessGuard({ children }: Props) {
  const pathname = usePathname();
  const router = useRouter();
  const mounted = useSyncExternalStore(
    subscribeToMount,
    () => true,
    () => false,
  );

  // Đọc thông tin user từ Cookie snapshot
  const userSnapshot = useSyncExternalStore(
    subscribeAuthUser,
    getAuthUserSnapshot,
    () => null,
  );

  const user = useMemo(
    () => parseAuthUserSnapshot(userSnapshot),
    [userSnapshot],
  );

  const roles = user?.roles ?? [];
  const permissions = user?.permissions ?? [];

  // Kiểm tra quyền truy cập route
  const allowed = !!user && canAccessAdminRoute(
    pathname,
    roles,
    permissions,
  );

  useEffect(() => {
    // CHỈ KIỂM TRA REDIRECT KHI CLIENT ĐÃ HYDRATE & MOUNT HOÀN TẤT
    if (!mounted) return;

    // Chưa đăng nhập
    if (!user) {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
      return;
    }

    // Không đủ quyền truy cập
    if (!allowed) {
      router.replace('/unauthorized');
    }
  }, [mounted, user, pathname, allowed, router]);

  // Trong lúc SSR hoặc đang hydrate client, hiển thị trạng thái chờ an toàn
  if (!mounted || !allowed) {
    return (
      <div
        className="flex min-h-[50vh] items-center justify-center"
        role="status"
        aria-live="polite"
      >
        <p className="text-sm text-stone-500">
          Đang kiểm tra quyền truy cập...
        </p>
      </div>
    );
  }

  return <>{children}</>;
}
