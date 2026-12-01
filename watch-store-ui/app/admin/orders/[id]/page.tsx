'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useAuthUser } from '@/features/auth/hooks/useAuthUser';
import AdminOrderDetailView from '@/features/orders/components/admin/AdminOrderDetailView';

export default function AdminOrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { userId, isLoading } = useAuthUser();

  if (isLoading) {
    return (
      <div className="mx-auto max-w-7xl space-y-5">
        <div className="h-40 animate-pulse rounded-xl bg-white" />
        <div className="h-96 animate-pulse rounded-xl bg-white" />
      </div>
    );
  }

  if (!userId || !id) {
    return (
      <div className="rounded-xl border border-stone-200 bg-white p-10 text-center">
        <p className="text-sm text-stone-600">Không thể truy cập thông tin đơn hàng.</p>
        <Link href="/admin/orders" className="mt-3 inline-block text-xs font-semibold text-[#9a7b3c]">Quay lại danh sách</Link>
      </div>
    );
  }

  return <AdminOrderDetailView key={`${userId}:${id}`} userId={userId} orderId={id} />;
}