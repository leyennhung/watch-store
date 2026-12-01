'use client';

import { useState } from 'react';
import { CheckCircle2, ShieldCheck, LoaderCircle, AlertCircle, X } from 'lucide-react';
import { useAdminOrderActions } from '../../hooks/useAdminOrderActions';
import type { AdminOrderDetailResponse } from '../../types/order-admin.type';

type Props = {
  userId: string;
  order: AdminOrderDetailResponse;
  canManage: boolean;
};

export default function AdminOrderActions({ userId, order, canManage }: Props) {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const { confirmOrder } = useAdminOrderActions(userId, order.orderId);

  // Kiểm tra điều kiện hiển thị thao tác xác nhận.
  const isPending = order.status === 'PENDING_CONFIRMATION';
  const isPaymentValid =
    (order.paymentMethod === 'COD' && order.paymentStatus === 'UNPAID') ||
    (order.paymentMethod === 'VNPAY' && order.paymentStatus === 'PAID');

  const canConfirm = canManage && isPending && isPaymentValid;
  const isSubmitting = confirmOrder.isPending;

  // Người dùng không có quyền cập nhật không hiển thị khu vực thao tác.
  if (!canManage) return null;

  function handleOpen() {
    confirmOrder.reset();
    setConfirmOpen(true);
  }

  function handleClose() {
    if (isSubmitting) return;
    setConfirmOpen(false);
    confirmOrder.reset();
  }

  function handleConfirm() {
    if (!canConfirm || isSubmitting) return;

    confirmOrder.mutate(undefined, {
      onSuccess: () => setConfirmOpen(false),
    });
  }

  return (
    <section className="rounded-xl border border-stone-200 bg-white p-4">
      {/* Tiêu đề khu vực thao tác */}
      <div className="flex items-center gap-2.5">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#f6f2e9] text-[#9a7b3c]">
          <ShieldCheck size={19} strokeWidth={1.7} />
        </div>
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-wider text-[#9a7b3c]">Vận hành</p>
          <h2 className="font-display text-lg text-[#0f1f3d]">Thao tác đơn hàng</h2>
        </div>
      </div>

      {/* Thao tác theo trạng thái hiện tại */}
      <div className="mt-4 space-y-2">
        {isPending ? (
          <>
            <p className="text-xs leading-relaxed text-stone-500">
              Kiểm tra thông tin đơn hàng trước khi xác nhận và chuẩn bị sản phẩm.
            </p>

            <button type="button" onClick={handleOpen} disabled={!canConfirm || isSubmitting}
              className="flex h-10 w-full items-center justify-center gap-2 rounded-md bg-[#0f1f3d] px-3 text-xs font-semibold text-white transition-colors hover:bg-[#1b3052] disabled:cursor-not-allowed disabled:opacity-50">
              <CheckCircle2 size={16} /> Xác nhận đơn hàng
            </button>

            {!isPaymentValid && (
              <p className="flex items-center gap-1.5 text-[11px] text-amber-700">
                <AlertCircle size={13} /> Thanh toán chưa đủ điều kiện xác nhận.
              </p>
            )}
          </>
        ) : (
          <p className="rounded-md bg-[#f6f2e9] px-3 py-2.5 text-xs leading-relaxed text-stone-600">
            {order.status === 'CONFIRMED'
              ? 'Đơn hàng đã được xác nhận. Tiếp theo là chuẩn bị sản phẩm và vận chuyển.'
              : 'Không có thao tác xác nhận ở trạng thái hiện tại.'}
          </p>
        )}
      </div>

      {/* Hộp thoại xác nhận đơn hàng */}
      {confirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div role="dialog" aria-modal="true" aria-labelledby="confirm-order-title"
            className="w-full max-w-sm rounded-xl border border-stone-200 bg-white p-5 shadow-xl">

            <div className="flex items-start justify-between gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#f6f2e9] text-[#9a7b3c]">
                <CheckCircle2 size={23} strokeWidth={1.7} />
              </div>
              <button type="button" onClick={handleClose} disabled={isSubmitting} aria-label="Đóng"
                className="rounded-md p-1 text-stone-400 hover:bg-stone-100 disabled:opacity-50">
                <X size={19} />
              </button>
            </div>

            <h3 id="confirm-order-title" className="mt-3 font-display text-xl text-[#0f1f3d]">Xác nhận đơn hàng?</h3>
            <p className="mt-2 text-xs leading-relaxed text-stone-500">
              Bạn có chắc chắn muốn xác nhận đơn <b className="text-[#0f1f3d]">#{order.orderCode}</b>?
              Đơn hàng sẽ được chuyển sang trạng thái đã xác nhận để chuẩn bị sản phẩm.
            </p>

            {confirmOrder.isError && (
              <div role="alert" className="mt-3 flex items-start gap-2 rounded-md border border-red-200 bg-red-50 p-2.5 text-xs text-red-700">
                <AlertCircle size={15} className="shrink-0" />
                <span>{confirmOrder.error instanceof Error ? confirmOrder.error.message : 'Không thể xác nhận đơn hàng.'}</span>
              </div>
            )}

            {!canConfirm && !isSubmitting && (
              <p className="mt-3 text-xs text-amber-700">Đơn hàng không còn đủ điều kiện xác nhận.</p>
            )}

            <div className="mt-5 grid grid-cols-2 gap-2">
              <button type="button" onClick={handleClose} disabled={isSubmitting}
                className="h-9 rounded-md border border-stone-300 text-xs font-medium text-stone-600 hover:bg-stone-50 disabled:opacity-50">
                Quay lại
              </button>

              <button type="button" onClick={handleConfirm} disabled={isSubmitting || !canConfirm}
                className="flex h-9 items-center justify-center gap-1.5 rounded-md bg-[#0f1f3d] text-xs font-semibold text-white hover:bg-[#1b3052] disabled:opacity-50">
                {isSubmitting && <LoaderCircle size={14} className="animate-spin" />}
                {isSubmitting ? 'Đang xác nhận...' : 'Xác nhận'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}