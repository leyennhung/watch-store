
import type { LoginResponse } from '@/features/auth/types/auth.type';

export function getLoginRedirect(user: Pick<LoginResponse, 'roles'>): string {
  const roles = new Set(user.roles ?? []);

  // ADMIN luôn vào dashboard.
  if (roles.has('ADMIN')) {
    return '/admin/dashboard';
  }

  // STAFF vào trang admin.
  // Quyền truy cập từng trang sẽ do AdminAccessGuard kiểm tra.
  if (roles.has('STAFF')) {
    return '/admin/dashboard';
  }

  // CUSTOMER về trang chủ.
  if (roles.has('CUSTOMER')) {
    return '/';
  }

  // Không có role hợp lệ.
  return '/unauthorized';
}
