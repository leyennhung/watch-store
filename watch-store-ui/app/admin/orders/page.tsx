'use client';

import { useAuthUser } from '@/features/auth/hooks/useAuthUser';
import AdminOrderListView from '@/features/orders/components/admin/AdminOrderListView';

export default function AdminOrdersPage() {
  const { userId, isLoading } = useAuthUser();

  if (isLoading) {
    return (
      <div className="mx-auto max-w-7xl space-y-5">
        <div className="h-24 animate-pulse rounded-xl bg-white" />
        <div className="h-36 animate-pulse rounded-xl bg-white" />
        <div className="h-96 animate-pulse rounded-xl bg-white" />
      </div>
    );
  }

  if (!userId) {
    return (
      <div className="rounded-xl border border-stone-200 bg-white p-10 text-center text-sm text-stone-500">
        Vui lòng đăng nhập để truy cập trang quản lý đơn hàng.
      </div>
    );
  }

  return <AdminOrderListView key={userId} userId={userId} />;
}