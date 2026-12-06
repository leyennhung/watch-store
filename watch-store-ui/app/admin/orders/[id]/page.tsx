'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useAuthUser } from '@/features/auth/hooks/useAuthUser';
import AdminOrderDetailView from '@/features/orders/components/admin/AdminOrderDetailView';

export default function AdminOrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user, userId, isLoading } = useAuthUser();

  // Lấy vai trò và quyền của người dùng hiện tại.
  const roles = user?.roles ?? [];
  const permissions = user?.permissions ?? [];

  // Kiểm tra quyền quản lý và xem đơn hàng.
  const isAdmin = roles.includes('ADMIN');
  const isStaff = roles.includes('STAFF');

  const canManage = isAdmin || (isStaff && permissions.includes('ORDER_MANAGE'));
  const canRead = canManage || (isStaff && permissions.includes('ORDER_READ'));

  // Chờ khởi tạo thông tin đăng nhập.
  if (isLoading) {
    return (
      <div className="mx-auto max-w-7xl space-y-5">
        <div className="h-40 animate-pulse rounded-xl bg-white" />
        <div className="h-96 animate-pulse rounded-xl bg-white" />
      </div>
    );
  }

  // Kiểm tra thông tin đăng nhập và quyền truy cập.
  if (!userId || !id || !canRead) {
    return (
      <div className="rounded-xl border border-stone-200 bg-white p-10 text-center">
        <p className="text-sm text-stone-600">Bạn không có quyền truy cập thông tin đơn hàng.</p>
        <Link href="/admin/orders" className="mt-3 inline-block text-xs font-semibold text-[#9a7b3c]">
          Quay lại danh sách
        </Link>
      </div>
    );
  }

  // Hiển thị chi tiết đơn hàng và truyền quyền quản lý.
  return <AdminOrderDetailView key={`${userId}:${id}`} userId={userId} orderId={id} canManage={canManage} isAdmin={isAdmin} />;
}