'use client';

import { useState } from 'react';
import { CircleX } from 'lucide-react';
import { useOrderActions } from '../hooks/useOrderActions';
import type { OrderDetailResponse } from '../types/order.type';
import OrderCancelDialog from './shared/OrderCancelDialog';

type Props = {
  userId: string;
  order: OrderDetailResponse;
};

export default function OrderActions({ userId, order }: Props) {
  const [cancelOpen, setCancelOpen] = useState(false);
  const { cancelOrder, isSubmitting } = useOrderActions(userId, order.orderId);

  // Customer chỉ được hủy đơn chưa xác nhận và đủ điều kiện thanh toán.
  const isCodUnpaid = order.paymentMethod === 'COD' && order.paymentStatus === 'UNPAID';
  const isVnpayPaid = order.paymentMethod === 'VNPAY' && order.paymentStatus === 'PAID';

  const canCancel =
    order.status === 'PENDING_CONFIRMATION' &&
    (isCodUnpaid || isVnpayPaid) &&
    order.shipments.length === 0 &&
    !order.shippedAt;

  function handleCancel(reason: string) {
    if (!canCancel || isSubmitting) return;
    cancelOrder.mutate({ reason }, { onSuccess: () => setCancelOpen(false) });
  }

  function handleClose() {
    if (isSubmitting) return;
    setCancelOpen(false);
    cancelOrder.reset();
  }

  // Đơn đã hủy không còn thao tác khả dụng.
    if (order.status === 'CANCELLED' && !cancelOpen) {
    return null;
    }

  if (!canCancel && !cancelOpen) return null;

  return (
    <section className="rounded-xl border border-stone-200 bg-white p-4">
      <h2 className="font-display text-lg text-[#0f1f3d]">Thao tác đơn hàng</h2>
      <p className="mt-1 text-xs text-stone-500">Bạn có thể hủy đơn trước khi cửa hàng xác nhận.</p>

      <button type="button" disabled={isSubmitting || !canCancel}
        onClick={() => { cancelOrder.reset(); setCancelOpen(true); }}
        className="mt-3 flex h-10 w-full items-center justify-center gap-2 rounded-md border border-red-200 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50">
        <CircleX size={16} /> Hủy đơn hàng
      </button>

      {cancelOpen && (
        <OrderCancelDialog orderCode={order.orderCode} audience="customer" isPaid={isVnpayPaid}
          isSubmitting={isSubmitting} canCancel={canCancel} error={cancelOrder.error?.message}
          onClose={handleClose} onConfirm={handleCancel} />
      )}
    </section>
  );
}