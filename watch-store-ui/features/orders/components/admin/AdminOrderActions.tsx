'use client';

import { useState } from 'react';
import { Truck , CheckCircle2, ShieldCheck, LoaderCircle, AlertCircle, CircleX, PackageCheck } from 'lucide-react';
import { useAdminOrderActions } from '../../hooks/useAdminOrderActions';
import type { AdminOrderDetailResponse } from '../../types/order-admin.type';
import OrderCancelDialog from '../shared/OrderCancelDialog';
import {
  canConfirmOrder, canCancelAdminOrder,
  isOrderPaymentValid, hasOrderHandover,
  canCompleteOrder,
} from '../../utils/order-policy';
import { hasBlockingShipment } from '@/features/shipping/utils/shipment-status';
import OrderCompleteDialog from '../shared/OrderCompleteDialog';

type Props = {
  userId: string;
  order: AdminOrderDetailResponse;
  canManage: boolean;
  orderFetching?: boolean;
};

export default function AdminOrderActions({userId, order, canManage, orderFetching = false,}: Props) {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [completeOpen, setCompleteOpen] = useState(false);
  const { confirmOrder, cancelOrder, completeOrder, isSubmitting } = useAdminOrderActions(userId, order.orderId);

  // Kiểm tra điều kiện thanh toán của đơn hàng.
  const isVnpayPaid = order.paymentMethod === 'VNPAY' && order.paymentStatus === 'PAID';
  const isPaymentValid = isOrderPaymentValid(order);

  // Kiểm tra trạng thái hiện tại của đơn hàng.
  const isPending = order.status === 'PENDING_CONFIRMATION';
  const isConfirmed = order.status === 'CONFIRMED';
  const isShipping = order.status === 'SHIPPING';
  const isDelivered = order.status === 'DELIVERED';
  const isCompleted = order.status === 'COMPLETED';

  // Chỉ chặn khi còn vận đơn cần xử lý hoặc đơn đã bàn giao.
  const hasShipment =
    hasBlockingShipment(order.shipments) || hasOrderHandover(order);

  // Kiểm tra quyền và điều kiện nghiệp vụ trước khi thao tác.
  const canConfirm = canManage && !orderFetching && canConfirmOrder(order);
  const canCancel = canManage && !orderFetching && canCancelAdminOrder(order);
  const canComplete = canManage && !orderFetching && canCompleteOrder(order);
  
  if (!canManage) return null;

  // Xác nhận đơn hàng.
  function handleConfirm() {
    if (!canConfirm || isSubmitting) return;
    confirmOrder.mutate(undefined, { onSuccess: () => setConfirmOpen(false) });
  }

  // Hủy đơn hàng.
  function handleCancel(reason: string) {
    if (!canCancel || isSubmitting) return;
    cancelOrder.mutate({ reason }, { onSuccess: () => setCancelOpen(false) });
  }

  function closeCancel() {
    if (isSubmitting) return;
    setCancelOpen(false);
    cancelOrder.reset();
  }

  // Hoàn thành đơn hàng sau khi giao hàng và thanh toán thành công.
  function handleComplete() {
    if (!canComplete || isSubmitting) return;

    completeOrder.mutate(undefined, {
      onSuccess: () => setCompleteOpen(false),
    });
  }

  // Đóng hộp thoại hoàn thành đơn hàng.
  function closeComplete() {
    if (isSubmitting) return;

    setCompleteOpen(false);
    completeOrder.reset();
  }

  return (
    <section className="rounded-xl border border-stone-200 bg-white p-4">
      {/* Tiêu đề */}
      <div className="flex items-center gap-2.5">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#f6f2e9] text-[#9a7b3c]">
          <ShieldCheck size={19} strokeWidth={1.7} />
        </div>
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-wider text-[#9a7b3c]">Vận hành</p>
          <h2 className="font-display text-lg text-[#0f1f3d]">Thao tác đơn hàng</h2>
        </div>
      </div>

      {/* Thao tác theo trạng thái */}
      <div className="mt-4 space-y-2">
        {isPending && (
          <button type="button" disabled={!canConfirm || isSubmitting}
            onClick={() => { confirmOrder.reset(); setConfirmOpen(true); }}
            className="flex h-10 w-full items-center justify-center gap-2 rounded-md bg-[#0f1f3d] text-xs font-semibold text-white hover:bg-[#1b3052] disabled:opacity-50">
            <CheckCircle2 size={16} /> Xác nhận đơn hàng
          </button>
        )}

        {(isPending || isConfirmed) && (
          <button type="button" disabled={!canCancel || isSubmitting}
            onClick={() => { cancelOrder.reset(); setCancelOpen(true); }}
            className="flex h-10 w-full items-center justify-center gap-2 rounded-md border border-red-200 bg-white text-xs font-semibold text-red-700 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50">
            <CircleX size={16} /> Hủy đơn hàng
          </button>
        )}

        {/* Thông báo theo trạng thái */}
        {order.status === 'PENDING_PAYMENT' && (
          <p className="rounded-md bg-amber-50 p-3 text-xs text-amber-700">
            Cần đối soát thanh toán VNPay trước khi thực hiện hủy đơn.
          </p>
        )}

        {(isPending || isConfirmed) && !isPaymentValid && (
          <p className="flex items-start gap-1.5 text-[11px] text-amber-700">
            <AlertCircle size={14} className="shrink-0" /> Thanh toán chưa đủ điều kiện xử lý.
          </p>
        )}

        {/* Thông báo đơn hàng đang có vận đơn cần xử lý */}
        {(isPending || isConfirmed) && hasShipment && (
        <p className="rounded-md bg-amber-50 p-3 text-[11px] text-amber-700">
            Đơn hàng đang có vận đơn cần xử lý hoặc đã bàn giao vận chuyển.
            Không thể hủy đơn hàng ở thời điểm hiện tại.
        </p>
        )}

        {/* Thông báo đơn hàng đã xác nhận */}
        {isConfirmed && !hasShipment && (
        <p className="rounded-md bg-[#f6f2e9] p-3 text-xs text-stone-600">
            Đơn đã xác nhận. Tiếp theo là chuẩn bị sản phẩm và vận chuyển.
        </p>
        )}

        {/* Thông báo đơn hàng đang vận chuyển */}
        {isShipping && (
        <div className="flex items-start gap-2 rounded-md bg-blue-50 p-3">
            <Truck size={17} className="shrink-0 text-blue-600" />
            <div>
            <p className="text-xs font-semibold text-blue-800">
                Đơn hàng đang vận chuyển
            </p>
            <p className="mt-1 text-[11px] leading-relaxed text-blue-700">
                {order.shippedAt
                ? 'Hàng đã được bàn giao và xuất kho. Theo dõi tiến trình tại khu vực quản lý vận đơn.'
                : 'Chưa có thông tin thời điểm bàn giao. Cần kiểm tra lại dữ liệu đơn hàng.'}
            </p>
            </div>
        </div>
        )}
        {/* Thông báo đơn hàng đã giao thành công */}
    {isDelivered && (
      <>
        <div className="flex items-start gap-2 rounded-md bg-emerald-50 p-3">
          <PackageCheck size={17} className="shrink-0 text-emerald-600" />

          <div>
            <p className="text-xs font-semibold text-emerald-800">
              Đơn hàng đã giao thành công
            </p>

            <p className="mt-1 text-[11px] leading-relaxed text-emerald-700">
              GHN đã xác nhận giao hàng đến khách hàng.
            </p>

            {order.paymentStatus === 'PAID' && (
              <p className="mt-1 text-[11px] text-emerald-700">
                Đơn hàng đã được thanh toán đầy đủ.
              </p>
            )}
          </div>
        </div>

        {!canComplete && !orderFetching && (
          <p className="flex items-start gap-1.5 rounded-md bg-amber-50 p-3 text-[11px] text-amber-700">
            <AlertCircle size={14} className="shrink-0" />

            {order.paymentStatus !== 'PAID'
              ? 'Thanh toán chưa được xác nhận. Cần kiểm tra lại dữ liệu vận đơn.'
              : 'Đơn hàng chưa đủ điều kiện hoàn thành. Cần kiểm tra dữ liệu.'}
          </p>
        )}

        <button
          type="button"
          disabled={!canComplete || isSubmitting}
          onClick={() => {
            completeOrder.reset();
            setCompleteOpen(true);
          }}
          className="flex h-10 w-full items-center justify-center gap-2 rounded-md bg-[#0f1f3d] text-xs font-semibold text-white hover:bg-[#1b3052] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <CheckCircle2 size={16} />
          Hoàn thành đơn hàng
        </button>
      </>
    )}

  {/* Thông báo đơn hàng đã hoàn thành */}
  {isCompleted && (
    <div className="flex items-start gap-2 rounded-md bg-emerald-50 p-3">
      <CheckCircle2 size={17} className="shrink-0 text-emerald-600" />

      <div>
        <p className="text-xs font-semibold text-emerald-800">
          Đơn hàng đã hoàn thành
        </p>

        <p className="mt-1 text-[11px] leading-relaxed text-emerald-700">
          Đơn hàng đã hoàn tất quá trình giao hàng và thanh toán.
        </p>
      </div>
    </div>
  )}

        {/* Thông báo đơn hàng đã hủy */}
        {order.status === 'CANCELLED' && (
        <div className="rounded-md border border-red-100 bg-red-50 p-3">
            <p className="text-xs font-semibold text-red-700">Đơn hàng đã hủy</p>

            {order.cancellationReason && (
            <p className="mt-1 break-words text-xs text-red-600">
                {order.cancellationReason}
            </p>
            )}

            {order.paymentStatus === 'REFUND_PENDING' && (
            <p className="mt-2 text-[11px] text-amber-700">
                Đang chờ xử lý hoàn tiền.
            </p>
            )}
        </div>
        )}

        {/* Thông báo khi không có thao tác nghiệp vụ khả dụng */}
          {!isPending && !isConfirmed && !isShipping &&
            !isDelivered && !isCompleted &&
            !['PENDING_PAYMENT', 'CANCELLED'].includes(order.status) && (
              <p className="rounded-md bg-stone-50 p-3 text-xs text-stone-500">
                Không có thao tác khả dụng ở trạng thái hiện tại.
              </p>
          )}
      </div>

      {/* Hộp thoại xác nhận đơn */}
      {confirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div role="dialog" aria-modal="true" aria-labelledby="confirm-order-title"
            className="w-full max-w-sm rounded-xl bg-white p-5 shadow-xl">
            <CheckCircle2 size={30} strokeWidth={1.5} className="text-[#9a7b3c]" />

            <h3 id="confirm-order-title" className="mt-3 font-display text-xl text-[#0f1f3d]">Xác nhận đơn hàng?</h3>
            <p className="mt-2 text-xs leading-relaxed text-stone-500">
              Bạn có chắc chắn muốn xác nhận đơn <b>#{order.orderCode}</b>?
            </p>

            {confirmOrder.isError && (
              <p role="alert" className="mt-3 rounded-md bg-red-50 p-3 text-xs text-red-700">
                {confirmOrder.error.message}
              </p>
            )}

            <div className="mt-5 grid grid-cols-2 gap-2">
              <button type="button" disabled={isSubmitting}
                onClick={() => { setConfirmOpen(false); confirmOrder.reset(); }}
                className="h-9 rounded-md border border-stone-300 text-xs font-semibold text-stone-600 disabled:opacity-50">
                Quay lại
              </button>
              <button type="button" disabled={!canConfirm || isSubmitting} onClick={handleConfirm}
                className="flex h-9 items-center justify-center gap-2 rounded-md bg-[#0f1f3d] text-xs font-semibold text-white disabled:opacity-50">
                {confirmOrder.isPending && <LoaderCircle size={14} className="animate-spin" />}
                {confirmOrder.isPending ? 'Đang xác nhận...' : 'Xác nhận'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Hộp thoại hủy đơn dùng chung */}
      {cancelOpen && (
        <OrderCancelDialog orderCode={order.orderCode} audience="admin" isPaid={isVnpayPaid}
          isSubmitting={cancelOrder.isPending} canCancel={canCancel}
          error={cancelOrder.error?.message} onClose={closeCancel} onConfirm={handleCancel} />
      )}

      {/* Hộp thoại hoàn thành đơn hàng dùng chung */}
      {completeOpen && (
        <OrderCompleteDialog
          orderCode={order.orderCode}
          audience="admin"
          isSubmitting={completeOrder.isPending}
          canComplete={canComplete}
          error={completeOrder.error?.message}
          onClose={closeComplete}
          onConfirm={handleComplete}
        />
      )}
    </section>
  );
}