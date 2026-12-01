'use client';

import { formatVND } from '@/lib/format';

import type {
  PaymentMethod,
} from '@/features/payment/types/payment.type';

interface CheckoutSummaryProps {
  subtotal: number;
  totalQuantity: number;
  shippingFee: number | null;
  discountAmount?: number;
  totalAmount: number | null;

  paymentMethod: PaymentMethod;

  hasQuote?: boolean;
  remainingSeconds?: number;
  isLoadingPreview?: boolean;
  previewError?: string | null;

  disabled?: boolean;
  isSubmitting?: boolean;

  onRefreshQuote?: () => void;
  onSubmit: () => void;
}

function formatCountdown(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  const remaining = seconds % 60;

  return `${String(minutes).padStart(2, '0')}:${String(remaining).padStart(2, '0')}`;
}

export default function CheckoutSummary({
  subtotal,
  totalQuantity,
  shippingFee,
  discountAmount = 0,
  totalAmount,

  paymentMethod,

  hasQuote = false,
  remainingSeconds = 0,
  isLoadingPreview = false,
  previewError = null,

  disabled = false,
  isSubmitting = false,

  onRefreshQuote,
  onSubmit,
}: CheckoutSummaryProps) {
  const quoteExpired = hasQuote && remainingSeconds <= 0;

  return (
    <section className="rounded-xl border border-stone-200 bg-white p-5 sm:p-6">
      <h2 className="font-display text-xl text-[#0f1f3d]">
        Tóm tắt thanh toán
      </h2>

      <div className="mt-4 divide-y divide-stone-100">
        <div className="flex justify-between gap-3 py-3 text-xs">
          <span className="text-stone-500">Số lượng sản phẩm</span>
          <span className="font-medium">{totalQuantity} chiếc</span>
        </div>

        <div className="flex justify-between gap-3 py-3 text-xs">
          <span className="text-stone-500">Tạm tính</span>
          <span className="font-medium">{formatVND(subtotal)}</span>
        </div>

        <div className="flex justify-between gap-3 py-3 text-xs">
          <span className="text-stone-500">Phí vận chuyển</span>

          <span className="font-medium">
            {shippingFee === null
              ? 'Chưa xác định'
              : formatVND(shippingFee)}
          </span>
        </div>

        <div className="flex justify-between gap-3 py-3 text-xs">
          <span className="text-stone-500">Giảm giá</span>

          <span className="font-medium text-emerald-700">
            {discountAmount > 0
              ? `−${formatVND(discountAmount)}`
              : formatVND(0)}
          </span>
        </div>
      </div>

      {/* Tổng tiền lấy trực tiếp từ Checkout Preview */}
      <div className="mt-3 rounded-lg bg-[#f6f2e9] p-4">
        <p className="text-[10px] font-semibold uppercase tracking-wider text-stone-500">
          Tổng thanh toán
        </p>

        <p
          aria-live="polite"
          className="mt-1 text-2xl font-semibold tabular-nums text-[#0f1f3d]"
        >
          {isLoadingPreview
            ? 'Đang tính...'
            : totalAmount === null
              ? 'Chưa xác định'
              : formatVND(totalAmount)}
        </p>
      </div>

      {/* Trạng thái báo giá */}
      {isLoadingPreview ? (
        <div className="mt-4 flex items-center gap-2 text-xs text-stone-500">
          <div className="h-3 w-3 animate-spin rounded-full border border-stone-300 border-t-[#9a7b3c]" />
          Đang xác nhận giá và tồn kho...
        </div>
      ) : previewError ? (
        <div className="mt-4 rounded-lg bg-red-50 p-3">
          <p className="text-xs text-red-600">
            {previewError}
          </p>

          <button
            type="button"
            disabled={isSubmitting}
            onClick={onRefreshQuote}
            className="mt-2 text-xs font-medium text-red-700 hover:underline"
          >
            Cập nhật lại báo giá
          </button>
        </div>
      ) : quoteExpired ? (
        <div className="mt-4 rounded-lg bg-amber-50 p-3">
          <p className="text-xs text-amber-700">
            Báo giá đã hết hạn.
          </p>

          <button
            type="button"
            disabled={isSubmitting}
            onClick={onRefreshQuote}
            className="mt-2 text-xs font-semibold text-amber-800 hover:underline"
          >
            Cập nhật báo giá
          </button>
        </div>
      ) : hasQuote ? (
        <div className="mt-4 flex items-center justify-between gap-2 text-[11px]">
          <span className="text-emerald-700">
            Đã xác nhận báo giá
          </span>

          <span className="tabular-nums text-stone-500">
            Còn {formatCountdown(remainingSeconds)}
          </span>
        </div>
      ) : (
        <p className="mt-4 text-[11px] text-stone-500">
          Hoàn thành thông tin nhận hàng để xác nhận tổng tiền.
        </p>
      )}

      <button
        type="button"
        onClick={onSubmit}
        disabled={
          disabled ||
          isSubmitting ||
          isLoadingPreview ||
          !hasQuote ||
          quoteExpired ||
          totalAmount === null
        }
        aria-busy={isSubmitting}
        className="mt-5 w-full rounded-lg bg-[#0f1f3d] py-4 text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:bg-[#16305c] disabled:cursor-not-allowed disabled:opacity-40"
      >
        {isSubmitting
          ? 'Đang xử lý...'
          : paymentMethod === 'COD'
            ? 'Đặt hàng'
            : 'Thanh toán qua VNPay'}
      </button>

      <p className="mt-4 text-center text-[11px] leading-relaxed text-stone-500">
        Giá bán và tồn kho sẽ được xác nhận lại khi tạo đơn hàng.
      </p>
    </section>
  );
}