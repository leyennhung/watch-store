'use client';

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { useAuthUser } from '@/features/auth/hooks/useAuthUser';
import OrderListView from '@/features/orders/components/OrderListView';
import { userService } from '../../services/user.service';

export default function CustomerAccountView() {
  const { userId, isCustomer, isLoading } = useAuthUser();
  const profile = useQuery({
    queryKey: ['customer-profile', userId],
    queryFn: ({ signal }) => userService.getProfile(signal),
    enabled: !isLoading && isCustomer && !!userId,
  });

  if (isLoading) return <p role="status" className="p-6 text-sm text-stone-600">Đang kiểm tra tài khoản…</p>;
  if (!isCustomer || !userId) return (
    <main className="mx-auto max-w-3xl p-6">
      <h1 className="font-display text-3xl">Thông tin tài khoản</h1>
      <p className="mt-3 text-sm text-stone-600">Đăng nhập bằng tài khoản khách hàng để xem hồ sơ và đơn hàng.</p>
      {!userId && <Link href="/login" className="mt-3 inline-block font-semibold text-[#8a6a2d]">Đăng nhập</Link>}
    </main>
  );

  return (
    <main className="mx-auto max-w-6xl space-y-6 px-4 py-8 text-[#0f1f3d] md:px-6">
      <section className="rounded-xl border border-stone-200 bg-white p-5">
        <h1 className="font-display text-3xl">Thông tin tài khoản</h1>
        {profile.isPending ? <p role="status" className="mt-3 text-sm text-stone-600">Đang tải hồ sơ…</p>
          : profile.isError ? <div role="alert" className="mt-3 flex flex-wrap gap-3 text-sm text-red-700">
            {profile.error.message}
            <button type="button" className="underline" onClick={() => void profile.refetch()}>Thử lại</button>
          </div> : (
            <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-3">
              {[
                ['Họ và tên', profile.data.fullName],
                ['Email', profile.data.email],
                ['Điện thoại', profile.data.phone],
              ].map(([label, value]) => <div key={label} className="min-w-0">
                <dt className="text-xs text-stone-600">{label}</dt>
                <dd className="mt-1 break-words font-semibold">{value || 'Chưa cập nhật'}</dd>
              </div>)}
            </dl>
          )}
      </section>
      <OrderListView key={userId} userId={userId} embedded />
    </main>
  );
}
