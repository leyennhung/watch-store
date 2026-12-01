'use client';

import { formatVND } from '@/lib/format';

import type {
  ShippingOptionResponse,
} from '../types/shipping.type';

interface CheckoutShippingProps {
  options: ShippingOptionResponse[];
  selectedId: number | null;
  hasAddress: boolean;
  isLoading?: boolean;
  isError?: boolean;
  errorMessage?: string;
  disabled?: boolean;
  onRetry?: () => void;
  onChange: (serviceId: number) => void;
}

export default function CheckoutShipping({
  options,
  selectedId,
  hasAddress,
  isLoading = false,
  isError = false,
  errorMessage,
  disabled = false,
  onRetry,
  onChange,
}: CheckoutShippingProps) {
  return (
    <section className="rounded-xl border border-stone-200 bg-white p-5 sm:p-6">
      <div className="flex items-start gap-3">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#f6f2e9] text-xs font-semibold text-[#9a7b3c]">
          02
        </span>

        <div>
          <h2 className="font-display text-xl text-[#0f1f3d]">
            Phương thức vận chuyển
          </h2>

          <p className="mt-1 text-xs text-stone-500">
            Đơn hàng được vận chuyển bởi Giao Hàng Nhanh.
          </p>
        </div>
      </div>

      {!hasAddress ? (
        <div className="mt-5 rounded-lg border border-dashed border-stone-200 p-4">
          <p className="text-xs leading-relaxed text-stone-500">
            Vui lòng hoàn thành thông tin nhận hàng để tính phí vận chuyển.
          </p>
        </div>
      ) : isLoading ? (
        <div className="mt-5 flex items-center gap-3 rounded-lg bg-stone-50 p-4">
          <div className="h-4 w-4 animate-spin rounded-full border-2 border-stone-200 border-t-[#9a7b3c]" />

          <p className="text-xs text-stone-500">
            Đang tính phí vận chuyển...
          </p>
        </div>
      ) : isError ? (
        <div className="mt-5 rounded-lg border border-red-100 bg-red-50 p-4">
          <p className="text-xs text-red-600">
            {errorMessage || 'Không thể tính phí vận chuyển.'}
          </p>

          <button
            type="button"
            disabled={disabled}
            onClick={onRetry}
            className="mt-3 text-xs font-semibold text-red-700 hover:underline"
          >
            Thử lại
          </button>
        </div>
      ) : options.length === 0 ? (
        <div className="mt-5 rounded-lg bg-stone-50 p-4">
          <p className="text-xs text-stone-500">
            Không có phương thức vận chuyển khả dụng.
          </p>
        </div>
      ) : (
        <div className="mt-5 space-y-3">
          {options.map(option => (
            <label
              key={option.serviceId}
              className={`flex cursor-pointer items-center gap-3 rounded-lg border p-4 transition-colors ${
                selectedId === option.serviceId
                  ? 'border-[#9a7b3c] bg-[#fbf8f2]'
                  : 'border-stone-200 hover:border-stone-300'
              }`}
            >
              <input
                type="radio"
                name="shippingService"
                checked={selectedId === option.serviceId}
                disabled={disabled}
                onChange={() => onChange(option.serviceId)}
                className="h-4 w-4 shrink-0 accent-[#9a7b3c]"
              />

              <div className="flex-1">
                <p className="text-sm font-medium text-[#0f1f3d]">
                  {option.serviceName}
                </p>

                <p className="mt-1 text-[11px] text-stone-500">
                  Giao Hàng Nhanh (GHN)
                </p>

                {option.estimatedDeliveryTime && (
                  <p className="mt-1 text-[11px] text-stone-500">
                    Dự kiến:{' '}
                    {new Date(
                      option.estimatedDeliveryTime,
                    ).toLocaleString('vi-VN', {
                      timeZone: 'Asia/Ho_Chi_Minh',
                    })}
                  </p>
                )}
              </div>

              <span className="shrink-0 text-sm font-semibold text-[#0f1f3d]">
                {formatVND(option.fee)}
              </span>
            </label>
          ))}
        </div>
      )}
    </section>
  );
}