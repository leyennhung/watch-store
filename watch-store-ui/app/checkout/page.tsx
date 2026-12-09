import { Suspense } from 'react';
import CheckoutView from '@/features/checkout/components/CheckoutView';

function CheckoutLoading() {
  return (
    <div className="mx-auto max-w-6xl px-6 py-24 text-center">
      <div className="mx-auto h-7 w-7 animate-spin rounded-full border-2 border-stone-200 border-t-[#9a7b3c]" />
      <p className="mt-3 text-sm text-stone-500">
        Đang tải thông tin thanh toán...
      </p>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<CheckoutLoading />}>
      <CheckoutView />
    </Suspense>
  );
}