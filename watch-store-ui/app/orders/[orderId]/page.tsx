'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useAuthUser } from '@/features/auth/hooks/useAuthUser';
import OrderDetailView from '@/features/orders/components/OrderDetailView';
import { OrderLoading } from '@/features/orders/components/OrderState';

export default function OrderDetailPage() {
  const { orderId } = useParams<{ orderId: string }>();
  const { userId, isCustomer, isLoading } = useAuthUser();

  return (
    <main className="mx-auto min-h-[60vh] max-w-6xl px-4 py-8 md:px-6">
      {isLoading ? (
        <OrderLoading />
      ) : !userId || !isCustomer ? (
        <div className="rounded-lg border border-gray-200 bg-white p-10 text-center">
          <h1 className="text-xl font-semibold text-gray-900">
            Vui lòng đăng nhập
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Bạn cần đăng nhập để xem chi tiết đơn hàng.
          </p>

          <Link
            href="/login"
            className="mt-5 inline-block rounded bg-[#9a7b3c] px-6 py-2.5 text-sm font-medium text-white"
          >
            Đăng nhập
          </Link>
        </div>
      ) : !orderId ? (
        <div className="rounded-lg border bg-white p-8 text-center">
          <p className="text-sm text-gray-600">
            Mã đơn hàng không hợp lệ.
          </p>

          <Link href="/order" className="mt-4 inline-block text-sm text-[#9a7b3c]">
            Quay lại danh sách đơn hàng
          </Link>
        </div>
      ) : (
        <OrderDetailView
          key={`${userId}:${orderId}`}
          userId={userId}
          orderId={orderId}
        />
      )}
    </main>
  );
}