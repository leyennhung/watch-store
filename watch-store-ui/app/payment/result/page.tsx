
'use client';

import { Suspense } from 'react';
import { useAuthUser } from '@/features/auth/hooks/useAuthUser';
import PaymentResultView from '@/features/payment/components/PaymentResultView';

// Giao diện chờ tải thông tin xác thực.
function PaymentLoading() {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-stone-200 border-t-[#9a7b3c]" />
      <p className="mt-4 text-sm text-stone-500">Đang tải thông tin thanh toán...</p>
    </div>
  );
}

// Lấy thông tin khách hàng hiện tại.
function PaymentResultContent() {
  const { userId, isCustomer, isLoading } = useAuthUser();

  if (isLoading) return <PaymentLoading />;

  return <PaymentResultView userId={isCustomer ? userId ?? '' : ''} />;
}

// Trang kết quả thanh toán.
export default function PaymentResultPage() {
  return (
    <Suspense fallback={<PaymentLoading />}>
      <PaymentResultContent />
    </Suspense>
  );
}
