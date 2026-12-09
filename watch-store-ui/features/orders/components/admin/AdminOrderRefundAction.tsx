'use client';

import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { adminOrderKeys } from '../../hooks/useAdminOrders';
import type { OrderPaymentResponse } from '../../types/order.type';
import { formatOrderPrice } from '../../utils/order-format';

import { PaymentRefundStatus } from '../../types/order-admin.type';
import { adminOrderService } from '../../services/admin-order.service';
type Props = {
  userId: string;
  orderId: string;
  payment: OrderPaymentResponse;
  orderFetching: boolean;
};

const statusLabels: Record<PaymentRefundStatus, string> = {
  SUBMITTING: 'Yêu cầu hoàn tiền đang được gửi',
  PROCESSING: 'VNPay đang xử lý hoàn tiền',
  SUCCEEDED: 'Đã hoàn tiền qua VNPay',
  REJECTED: 'VNPay từ chối hoàn tiền',
  REQUIRES_REVIEW: 'Cần đối chiếu với VNPay',
};

const buttonClass =
  'rounded-md bg-[#0f1f3d] px-4 py-2 text-xs font-semibold text-white disabled:opacity-50';

export default function AdminOrderRefundAction({
  userId, orderId, payment, orderFetching,
}: Props) {
  const [confirming, setConfirming] = useState(false);
  const queryClient = useQueryClient();
  const detailKey = adminOrderKeys.detail(userId, orderId);

  const refund = useMutation({
    mutationKey: [...detailKey, 'refund', payment.transactionRef],
    mutationFn: () => adminOrderService.refund(payment.transactionRef),
    retry: false,
    onSettled: async () => {
      await Promise.allSettled([
        queryClient.invalidateQueries({ queryKey: detailKey }),
        queryClient.invalidateQueries({ queryKey: adminOrderKeys.lists(userId) }),
        queryClient.invalidateQueries({ queryKey: adminOrderKeys.stats(userId) }),
      ]);
    },
  });

  const canRefund =
    payment.paymentMethod === 'VNPAY' &&
    payment.status === 'REFUND_PENDING' &&
    payment.refundedAmount === 0 &&
    payment.amount > 0 &&
    Boolean(payment.paidAt && payment.transactionRef);

  const result = refund.data;
  if (!canRefund && !result && !refund.isPending) return null;

  const disabled = orderFetching || refund.isPending;
  const amount = formatOrderPrice(result?.amount ?? payment.amount);

  function confirmRefund() {
    if (!canRefund || disabled || result) return;
    setConfirming(false);
    refund.mutate();
  }

  return (
    <section className="space-y-3 rounded-xl border border-stone-200 bg-white p-4">
      <h2 className="text-sm font-semibold text-[#0f1f3d]">Hoàn tiền VNPay</h2>

      <dl className="space-y-2 text-xs">
        <div className="flex justify-between gap-2">
          <dt className="text-stone-500">Số tiền hoàn</dt>
          <dd className="font-semibold text-[#0f1f3d]">{amount}</dd>
        </div>
        <div>
          <dt className="text-stone-500">Mã giao dịch thanh toán</dt>
          <dd className="break-all font-mono">{payment.transactionRef}</dd>
        </div>
      </dl>

      {refund.isPending && (
        <p role="status" className="text-xs text-stone-600">
          Đang gửi yêu cầu hoàn tiền…
        </p>
      )}

      {result && (
        <div
          role="status"
          className={`space-y-1 rounded-md p-3 text-xs ${
            result.status === 'SUCCEEDED'
              ? 'bg-emerald-50 text-emerald-800'
              : 'bg-amber-50 text-amber-800'
          }`}
        >
          <p className="font-semibold">{statusLabels[result.status]}</p>
          <p className="break-all">Mã yêu cầu {result.requestId}</p>
          {result.providerResponseCode && (
            <p>Mã phản hồi VNPay {result.providerResponseCode}</p>
          )}
          {result.providerRefundNo && (
            <p className="break-all">Mã giao dịch hoàn {result.providerRefundNo}</p>
          )}
        </div>
      )}

      {refund.isError && (
        <p role="alert" className="rounded-md bg-red-50 p-3 text-xs text-red-700">
          {refund.error instanceof Error
            ? refund.error.message
            : 'Không thể gửi yêu cầu hoàn tiền.'}
        </p>
      )}

      {canRefund && !result && !refund.isPending && (
        confirming ? (
          <div className="space-y-2 rounded-md border border-stone-200 p-3">
            <p className="text-xs text-stone-700">
              Xác nhận gửi yêu cầu hoàn toàn bộ {amount} cho giao dịch này?
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                className={buttonClass}
                disabled={disabled}
                onClick={confirmRefund}
              >
                Xác nhận hoàn tiền
              </button>
              <button
                type="button"
                className="rounded-md border border-stone-300 px-3 py-2 text-xs"
                onClick={() => setConfirming(false)}
              >
                Quay lại
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            className={buttonClass}
            disabled={disabled}
            onClick={() => {
              refund.reset();
              setConfirming(true);
            }}
          >
            Hoàn tiền qua VNPay
          </button>
        )
      )}
    </section>
  );
}