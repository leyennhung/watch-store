'use client';

import type {
  PaymentMethod,
} from '@/features/payment/types/payment.type';

interface CheckoutPaymentProps {
  value: PaymentMethod;
  disabled?: boolean;
  onChange: (value: PaymentMethod) => void;
}

const PAYMENT_METHODS = [
  {
    value: 'COD',
    title: 'Thanh toán khi nhận hàng',
    description: 'Thanh toán trực tiếp khi nhận được sản phẩm.',
  },
  {
    value: 'VNPAY',
    title: 'Thanh toán qua VNPay',
    description: 'Thanh toán trực tuyến qua ngân hàng hoặc QR Code.',
  },
] as const;

export default function CheckoutPayment({
  value,
  disabled = false,
  onChange,
}: CheckoutPaymentProps) {
  return (
    <fieldset
      disabled={disabled}
      className="rounded-xl border border-stone-200 bg-white p-5 sm:p-6"
    >
      <legend className="sr-only">
        Phương thức thanh toán
      </legend>

      <div className="flex items-start gap-3">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#f6f2e9] text-xs font-semibold text-[#9a7b3c]">
          03
        </span>

        <div>
          <h2 className="font-display text-xl text-[#0f1f3d]">
            Phương thức thanh toán
          </h2>

          <p className="mt-1 text-xs text-stone-500">
            Lựa chọn phương thức thanh toán phù hợp.
          </p>
        </div>
      </div>

      <div className="mt-5 space-y-3">
        {PAYMENT_METHODS.map(method => (
          <label
            key={method.value}
            className={`flex cursor-pointer items-center gap-3 rounded-lg border p-4 transition-colors ${
              value === method.value
                ? 'border-[#9a7b3c] bg-[#fbf8f2]'
                : 'border-stone-200 hover:border-stone-300'
            }`}
          >
            <input
              type="radio"
              name="paymentMethod"
              value={method.value}
              checked={value === method.value}
              onChange={() => onChange(method.value)}
              className="h-4 w-4 shrink-0 accent-[#9a7b3c]"
            />

            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-[#0f1f3d]">
                {method.title}
              </p>

              <p className="mt-1 text-[11px] leading-relaxed text-stone-500">
                {method.description}
              </p>
            </div>

            <span className="shrink-0 rounded-md border border-stone-200 bg-white px-3 py-2 text-xs font-bold">
              {method.value === 'VNPAY' ? (
                <>
                  <span className="text-[#005baa]">VN</span>
                  <span className="text-[#e52b35]">PAY</span>
                </>
              ) : (
                <span className="text-[#0f1f3d]">COD</span>
              )}
            </span>
          </label>
        ))}
      </div>

      {value === 'VNPAY' && (
        <p className="mt-4 rounded-lg bg-stone-50 p-3 text-[11px] leading-relaxed text-stone-500">
          Bạn sẽ được chuyển đến cổng thanh toán VNPay sau khi xác nhận đơn hàng.
        </p>
      )}
    </fieldset>
  );
}