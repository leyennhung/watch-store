
'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { usePaymentStatus, useVnpayPaymentUrl } from '../hooks/usePayment';
import { redirectToVnpay } from '../utils/payment-url';
import { useQuoteCountdown } from '@/features/checkout/hooks/useQuoteCountdown';
import { authSession } from '@/lib/auth/auth-session';
import { formatVND } from '@/lib/format';

const PAYMENT_LABELS = {
  UNPAID: 'Chưa thanh toán',
  PENDING: 'Đang xác nhận thanh toán',
  PAID: 'Thanh toán thành công',
  FAILED: 'Thanh toán thất bại',
  CANCELLED: 'Thanh toán đã bị hủy',
  EXPIRED: 'Thanh toán đã hết hạn',
  REFUND_PENDING: 'Đang chờ hoàn tiền',
  PARTIALLY_REFUNDED: 'Đã hoàn tiền một phần',
  REFUNDED: 'Đã hoàn tiền',
} as const;

const PAYMENT_DESCRIPTIONS = {
  UNPAID: 'Đơn hàng của bạn chưa được thanh toán.',
  PENDING: 'Hệ thống đang kiểm tra kết quả giao dịch.',
  PAID: 'Thanh toán đã được xác nhận. Đơn hàng của bạn đang được xử lý.',
  FAILED: 'Giao dịch chưa thành công. Vui lòng kiểm tra đơn hàng trước khi thanh toán lại.',
  CANCELLED: 'Giao dịch thanh toán đã bị hủy.',
  EXPIRED: 'Giao dịch đã hết thời hạn thanh toán.',
  REFUND_PENDING: 'Yêu cầu hoàn tiền đang được xử lý.',
  PARTIALLY_REFUNDED: 'Một phần số tiền thanh toán đã được hoàn lại.',
  REFUNDED: 'Số tiền thanh toán đã được hoàn lại.',
} as const;

interface Props {
  userId: string;
}

interface PaymentContentProps {
  userId: string;
  orderId: string;
}

// 1. Lấy Order ID và reset component khi thay đổi đơn hàng.
export default function PaymentResultView({ userId }: Props) {
  const searchParams = useSearchParams();
  const orderId = searchParams.get('orderId')?.trim() ?? '';

  if (!orderId) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="font-display text-2xl text-[#0f1f3d]">
          Thông tin đơn hàng không hợp lệ
        </h1>
        <Link href="/" className="mt-5 inline-block text-sm text-[#9a7b3c]">
          Quay về trang chủ
        </Link>
      </div>
    );
  }

  if (!userId) {
    const redirect = `/payment/result?orderId=${encodeURIComponent(orderId)}`;

    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="font-display text-2xl text-[#0f1f3d]">
          Vui lòng đăng nhập
        </h1>
        <p className="mt-2 text-sm text-stone-500">
          Đăng nhập để kiểm tra kết quả thanh toán.
        </p>
        <Link
          href={`/login?redirect=${encodeURIComponent(redirect)}`}
          className="mt-5 inline-block rounded-lg bg-[#0f1f3d] px-6 py-3 text-xs text-white"
        >
          Đăng nhập
        </Link>
      </div>
    );
  }

  return (
    <PaymentResultContent
      key={`${userId}:${orderId}`}
      userId={userId}
      orderId={orderId}
    />
  );
}

function PaymentResultContent({ userId, orderId }: PaymentContentProps) {
  const [pollingEnabled, setPollingEnabled] = useState(true);
  const [error, setError] = useState('');

  const mountedRef = useRef(false);
  const submittingRef = useRef(false);

  // 2. Lấy trạng thái thanh toán từ Backend.
  const {
    data: payment, isLoading, isError, isFetching, refetch,
  } = usePaymentStatus(userId, orderId, pollingEnabled);

  const paymentUrlMutation = useVnpayPaymentUrl();

  // 3. Giới hạn thời gian tự động kiểm tra trong 60 giây.
  useEffect(() => {
    mountedRef.current = true;

    const timeout = window.setTimeout(() => {
      setPollingEnabled(false);
    }, 60_000);

    return () => {
      mountedRef.current = false;
      window.clearTimeout(timeout);
    };
  }, []);

  // 4. Chuẩn hóa thời gian hết hạn theo múi giờ Việt Nam.
  const expiresAt = payment?.expiresAt
    ? /(?:Z|[+-]\d{2}:\d{2})$/i.test(payment.expiresAt)
      ? payment.expiresAt
      : `${payment.expiresAt}+07:00`
    : null;

  const remainingSeconds = useQuoteCountdown(
    payment?.status === 'PENDING' ? expiresAt : null,
  );

  const canContinuePayment =
    payment?.paymentMethod === 'VNPAY' &&
    payment.status === 'PENDING' &&
    remainingSeconds > 0 &&
    !isError;

  // 5. Kiểm tra lại trạng thái thanh toán thủ công.
  const handleCheckPayment = async () => {
    if (isFetching || submittingRef.current) return;

    setError('');
    await refetch();
  };

  // 6. Tiếp tục giao dịch VNPay đang chờ thanh toán.
  const handleContinuePayment = async () => {
    if (!canContinuePayment || submittingRef.current) return;

    // Kiểm tra lại thời hạn thực tế trước khi gửi request.
    if (!expiresAt || Date.parse(expiresAt) <= Date.now()) {
      setError('Giao dịch đã hết thời hạn thanh toán.');
      return;
    }

    const sessionVersion = authSession.getVersion();
    const isCurrent = () =>
      mountedRef.current && authSession.isCurrent(sessionVersion);

    submittingRef.current = true;
    setError('');

    try {
      const result = await paymentUrlMutation.mutateAsync(orderId);

      if (!isCurrent()) return;

      if (result.status !== 'PENDING') {
        await refetch();
        return;
      }

      if (!result.paymentUrl) {
        throw new Error('Không thể lấy URL thanh toán.');
      }

      redirectToVnpay(result.paymentUrl);
    } catch (error) {
      if (!isCurrent()) return;

      setError(error instanceof Error
        ? error.message
        : 'Không thể tiếp tục thanh toán.');
    } finally {
      submittingRef.current = false;
    }
  };

  // 7. Đang tải kết quả thanh toán.
  if (isLoading) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-stone-200 border-t-[#9a7b3c]" />
        <p className="mt-4 text-sm text-stone-500">
          Đang kiểm tra kết quả thanh toán...
        </p>
      </div>
    );
  }

  // 8. Không thể tải thông tin thanh toán.
  if (isError || !payment) {
    return (
      <div className="mx-auto my-12 max-w-xl rounded-xl border border-red-200 bg-white p-8 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-2xl text-red-600">
          !
        </div>
        <h1 className="mt-5 font-display text-2xl text-[#0f1f3d]">
          Không thể tải thông tin thanh toán
        </h1>
        <p className="mt-3 text-sm text-stone-500">
          Vui lòng kiểm tra kết nối hoặc thử lại sau.
        </p>
        <button
          type="button"
          disabled={isFetching}
          onClick={() => void handleCheckPayment()}
          className="mt-6 rounded-lg bg-[#0f1f3d] px-6 py-3 text-xs text-white disabled:opacity-50"
        >
          {isFetching ? 'Đang kiểm tra...' : 'Thử lại'}
        </button>
      </div>
    );
  }

  // 9. Xác định giao diện theo trạng thái thanh toán.
  const isPaid = payment.status === 'PAID';
  const isPending = payment.status === 'PENDING';
  const isFailed =
    payment.status === 'FAILED' ||
    payment.status === 'CANCELLED' ||
    payment.status === 'EXPIRED';

  const iconClass = isPaid
    ? 'bg-emerald-50 text-emerald-600'
    : isFailed
      ? 'bg-red-50 text-red-600'
      : 'bg-amber-50 text-[#9a7b3c]';

  const statusClass = isPaid
    ? 'bg-emerald-50 text-emerald-700'
    : isFailed
      ? 'bg-red-50 text-red-700'
      : 'bg-amber-50 text-amber-700';

  const countdown = `${String(Math.floor(remainingSeconds / 60)).padStart(2, '0')}:${String(remainingSeconds % 60).padStart(2, '0')}`;

  // 10. Giao diện kết quả thanh toán.
  return (
    <div className="mx-auto max-w-xl px-4 py-12 sm:py-16">
      <section className="rounded-xl border border-stone-200 bg-white p-6 text-center sm:p-10">

        {/* Biểu tượng trạng thái */}
        <div className={`mx-auto flex h-20 w-20 items-center justify-center rounded-full text-3xl ${iconClass}`}>
          {isPaid ? '✓' : isFailed ? '×' : isPending ? (
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-amber-200 border-t-[#9a7b3c]" />
          ) : '!'}
        </div>

        {/* Tiêu đề và mô tả */}
        <h1 className="mt-6 font-display text-3xl text-[#0f1f3d]">
          {PAYMENT_LABELS[payment.status]}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-stone-500">
          {PAYMENT_DESCRIPTIONS[payment.status]}
        </p>

        {/* Chi tiết giao dịch */}
        <div className="mt-7 space-y-4 rounded-lg bg-[#f6f2e9] p-5 text-left">
          <div className="flex justify-between gap-4 text-xs">
            <span className="shrink-0 text-stone-500">ID đơn hàng</span>
            <span className="break-all text-right font-medium text-[#0f1f3d]">
              {payment.orderId}
            </span>
          </div>

          <div className="flex justify-between gap-4 text-xs">
            <span className="shrink-0 text-stone-500">Mã giao dịch</span>
            <span className="break-all text-right font-medium">
              {payment.transactionRef}
            </span>
          </div>

          <div className="flex justify-between gap-4 text-xs">
            <span className="text-stone-500">Phương thức</span>
            <span className="font-medium">
              {payment.paymentMethod === 'VNPAY' ? 'VNPay' : 'Thanh toán khi nhận hàng'}
            </span>
          </div>

          <div className="flex items-center justify-between gap-4 text-xs">
            <span className="text-stone-500">Trạng thái</span>
            <span className={`rounded-full px-3 py-1 text-[10px] font-medium ${statusClass}`}>
              {PAYMENT_LABELS[payment.status]}
            </span>
          </div>

          <div className="flex items-center justify-between gap-4 border-t border-stone-200 pt-4">
            <span className="text-sm text-stone-600">Tổng thanh toán</span>
            <span className="text-xl font-semibold text-[#0f1f3d]">
              {formatVND(payment.amount)}
            </span>
          </div>
        </div>

        {/* Giao dịch đang chờ xác nhận */}
        {isPending && (
          <div className="mt-6 space-y-4">

            {payment.paymentMethod === 'VNPAY' && remainingSeconds > 0 && (
              <div className="rounded-lg border border-amber-200 bg-amber-50 p-4">
                <p className="text-xs text-amber-700">
                  Thời gian thanh toán còn lại
                </p>
                <p className="mt-2 text-2xl font-semibold tabular-nums text-[#9a7b3c]">
                  {countdown}
                </p>
              </div>
            )}

            {payment.paymentMethod === 'VNPAY' && expiresAt && remainingSeconds === 0 && (
              <p className="text-xs leading-relaxed text-amber-700">
                Thời hạn thanh toán đã kết thúc. Vui lòng chờ hệ thống xác nhận kết quả cuối cùng.
              </p>
            )}

            {!pollingEnabled && (
              <p className="text-xs leading-relaxed text-stone-500">
                Chưa nhận được xác nhận thanh toán. Bạn có thể kiểm tra lại hoặc quay lại sau.
              </p>
            )}

            <div className="flex flex-wrap justify-center gap-3">
              <button
                type="button"
                disabled={isFetching || paymentUrlMutation.isPending}
                onClick={() => void handleCheckPayment()}
                className="rounded-lg border border-stone-200 px-6 py-3 text-xs text-[#0f1f3d] hover:border-[#9a7b3c] disabled:opacity-50"
              >
                {isFetching ? 'Đang kiểm tra...' : 'Kiểm tra lại'}
              </button>

              {canContinuePayment && (
                <button
                  type="button"
                  disabled={paymentUrlMutation.isPending || isFetching}
                  onClick={() => void handleContinuePayment()}
                  className="rounded-lg bg-[#0f1f3d] px-6 py-3 text-xs text-white disabled:opacity-50"
                >
                  {paymentUrlMutation.isPending
                    ? 'Đang chuyển hướng...'
                    : 'Tiếp tục thanh toán'}
                </button>
              )}
            </div>
          </div>
        )}

        {/* Lỗi xử lý giao dịch */}
        {error && (
          <div role="alert" className="mt-5 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-600">
            {error}
          </div>
        )}

        {/* Điều hướng */}
        <div className="mt-7 flex flex-wrap justify-center gap-3 border-t border-stone-100 pt-6">
          <Link
            href={isPaid ? '/orders' : '/cart'}
            className="rounded-lg border border-stone-200 px-6 py-3 text-xs text-[#0f1f3d] hover:border-[#9a7b3c]"
          >
            {isPaid ? 'Đơn hàng của tôi' : 'Về giỏ hàng'}
          </Link>
          <Link
            href="/products"
            className="rounded-lg bg-[#0f1f3d] px-6 py-3 text-xs text-white"
          >
            Tiếp tục mua sắm
          </Link>
        </div>
      </section>

      <p className="mt-5 text-center text-[11px] leading-relaxed text-stone-400">
        Kết quả thanh toán được xác nhận trực tiếp từ hệ thống.
        Vui lòng không tạo lại đơn hàng khi giao dịch đang được xử lý.
      </p>
    </div>
  );
}
