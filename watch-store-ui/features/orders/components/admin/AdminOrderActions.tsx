'use client';

import { useRef, useState } from 'react';
import {
  Truck, CheckCircle2, ShieldCheck, LoaderCircle,
  AlertCircle, CircleX, PackageCheck, PackageOpen, RotateCcw,
} from 'lucide-react';

import { useAdminOrderActions } from '../../hooks/useAdminOrderActions';
import type { AdminOrderDetailResponse, OrderReturnReceiveRequest } from '../../types/order-admin.type';

import OrderCancelDialog from '../shared/OrderCancelDialog';
import OrderCompleteDialog from '../shared/OrderCompleteDialog';
import AdminOrderReturnDialog from './AdminOrderReturnDialog';

import {
  canConfirmOrder, canCancelAdminOrder, isOrderPaymentValid,
  hasOrderHandover, canCompleteOrder, canReceiveReturn,
  hasReturnedShipment, getReturnReceiveBlockedReason,
} from '../../utils/order-policy';

import { hasBlockingShipment } from '@/features/shipping/utils/shipment-status';

type Props = {
  userId: string;
  order: AdminOrderDetailResponse;
  canManage: boolean;
  orderFetching?: boolean;
};

type OrderAction = 'confirm' | 'cancel' | 'complete' | 'receive-return';

const PRIMARY_BUTTON =
  'flex h-10 w-full items-center justify-center gap-2 rounded-md bg-[#0f1f3d] text-xs font-semibold text-white hover:bg-[#1b3052] disabled:cursor-not-allowed disabled:opacity-50';

export default function AdminOrderActions({
  userId, order, canManage, orderFetching = false,
}: Props) {
  const [activeDialog, setActiveDialog] = useState<OrderAction | null>(null);
  const actionLock = useRef(false);

  const {
    confirmOrder, cancelOrder, completeOrder,
    receiveReturn, isSubmitting, resetActions,
  } = useAdminOrderActions(userId, order.orderId);

  // Kiểm tra trạng thái thanh toán.
  const isVnpayPaid = order.paymentMethod === 'VNPAY' && order.paymentStatus === 'PAID';
  const isPaymentValid = isOrderPaymentValid(order);

  // Kiểm tra trạng thái hiện tại của đơn hàng.
  const isPending = order.status === 'PENDING_CONFIRMATION';
  const isConfirmed = order.status === 'CONFIRMED';
  const isShipping = order.status === 'SHIPPING';
  const isDelivered = order.status === 'DELIVERED';
  const isCompleted = order.status === 'COMPLETED';
  const isReturning = order.status === 'RETURNING';
  const isReturned = order.status === 'RETURNED';
  const isCancelled = order.status === 'CANCELLED';

  // Kiểm tra tình trạng vận đơn.
  const hasShipment = hasBlockingShipment(order.shipments) || hasOrderHandover(order);
  const shipmentReturned = hasReturnedShipment(order);
  const deliveryFailed = order.shipments.some(shipment => shipment.status === 'DELIVERY_FAILED');

  // Kiểm tra quyền và điều kiện nghiệp vụ.
  const canOperate = canManage && !orderFetching;
  const canConfirm = canOperate && canConfirmOrder(order);
  const canCancel = canOperate && canCancelAdminOrder(order);
  const canComplete = canOperate && canCompleteOrder(order);
  const canReceive = canOperate && canReceiveReturn(order);

  const returnBlockedReason = isReturning
    ? getReturnReceiveBlockedReason(order)
    : null;

  // Mở dialog tương ứng với thao tác được chọn.
  function openDialog(action: OrderAction, allowed: boolean) {
    if (!allowed || isSubmitting || actionLock.current || activeDialog) return;

    resetActions();
    setActiveDialog(action);
  }

  // Đóng dialog và xóa kết quả mutation trước đó.
  function closeDialog() {
    if (isSubmitting || actionLock.current) return;

    setActiveDialog(null);
    resetActions();
  }

  // Thực hiện thao tác và chặn gửi nhiều request đồng thời.
  async function executeAction(
    action: OrderAction,
    allowed: boolean,
    execute: () => Promise<unknown>,
  ) {
    if (
      !allowed ||
      activeDialog !== action ||
      isSubmitting ||
      actionLock.current
    ) return;

    actionLock.current = true;

    try {
      await execute();
      setActiveDialog(null);
    } catch {
      // Lỗi được hiển thị từ mutation trong dialog tương ứng.
    } finally {
      actionLock.current = false;
    }
  }

  // Xác nhận đơn hàng.
  function handleConfirm() {
    void executeAction('confirm', canConfirm, () => confirmOrder.mutateAsync());
  }

  // Hủy đơn hàng.
  function handleCancel(reason: string) {
    if (!reason.trim()) return;

    void executeAction('cancel', canCancel, () =>
      cancelOrder.mutateAsync({ reason: reason.trim() }),
    );
  }

  // Hoàn thành đơn hàng đã giao thành công.
  function handleComplete() {
    void executeAction('complete', canComplete, () => completeOrder.mutateAsync());
  }

  // Kiểm nhận hàng hoàn và ghi nhận kết quả từng serial.
  function handleReceiveReturn(payload: OrderReturnReceiveRequest) {
    void executeAction('receive-return', canReceive, () =>
      receiveReturn.mutateAsync(payload),
    );
  }

  if (!canManage) return null;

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
            onClick={() => openDialog('confirm', canConfirm)}
            className={PRIMARY_BUTTON}>
            <CheckCircle2 size={16} /> Xác nhận đơn hàng
          </button>
        )}

        {(isPending || isConfirmed) && (
          <button type="button" disabled={!canCancel || isSubmitting}
            onClick={() => openDialog('cancel', canCancel)}
            className="flex h-10 w-full items-center justify-center gap-2 rounded-md border border-red-200 bg-white text-xs font-semibold text-red-700 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50">
            <CircleX size={16} /> Hủy đơn hàng
          </button>
        )}

        {/* Đơn hàng đang chờ thanh toán */}
        {order.status === 'PENDING_PAYMENT' && (
          <p className="rounded-md bg-amber-50 p-3 text-xs text-amber-700">
            Cần đối soát thanh toán VNPay trước khi thực hiện hủy đơn.
          </p>
        )}

        {/* Thanh toán chưa đủ điều kiện */}
        {(isPending || isConfirmed) && !isPaymentValid && (
          <p className="flex items-start gap-1.5 text-[11px] text-amber-700">
            <AlertCircle size={14} className="shrink-0" />
            Thanh toán chưa đủ điều kiện xử lý.
          </p>
        )}

        {/* Đơn hàng đang có vận đơn cần xử lý */}
        {(isPending || isConfirmed) && hasShipment && (
          <p className="rounded-md bg-amber-50 p-3 text-[11px] text-amber-700">
            Đơn hàng đang có vận đơn cần xử lý hoặc đã bàn giao vận chuyển.
            Không thể hủy đơn hàng ở thời điểm hiện tại.
          </p>
        )}

        {/* Đơn hàng đã xác nhận */}
        {isConfirmed && !hasShipment && (
          <p className="rounded-md bg-[#f6f2e9] p-3 text-xs text-stone-600">
            Đơn đã xác nhận. Tiếp theo là chuẩn bị sản phẩm và vận chuyển.
          </p>
        )}

        {/* Đơn hàng đang vận chuyển */}
        {isShipping && (
          <div className="flex items-start gap-2 rounded-md bg-blue-50 p-3">
            <Truck size={17} className="shrink-0 text-blue-600" />
            <div>
              <p className="text-xs font-semibold text-blue-800">Đơn hàng đang vận chuyển</p>
              <p className="mt-1 text-[11px] leading-relaxed text-blue-700">
                {order.shippedAt
                  ? 'Hàng đã được bàn giao và xuất kho. Theo dõi tiến trình tại khu vực quản lý vận đơn.'
                  : 'Chưa có thông tin thời điểm bàn giao. Cần kiểm tra lại dữ liệu đơn hàng.'}
              </p>
            </div>
          </div>
        )}

        {/* GHN giao hàng thất bại nhưng chưa hoàn hàng */}
        {isShipping && deliveryFailed && (
          <div className="flex items-start gap-2 rounded-md bg-amber-50 p-3">
            <AlertCircle size={16} className="shrink-0 text-amber-600" />
            <div>
              <p className="text-xs font-semibold text-amber-800">Giao hàng thất bại</p>
              <p className="mt-1 text-[11px] leading-relaxed text-amber-700">
                GHN có thể tiếp tục giao lại hoặc hoàn hàng. Chưa thực hiện nhập kho hay hoàn tiền.
              </p>
            </div>
          </div>
        )}

        {/* Đơn hàng đã giao thành công */}
        {isDelivered && (
          <>
            <div className="flex items-start gap-2 rounded-md bg-emerald-50 p-3">
              <PackageCheck size={17} className="shrink-0 text-emerald-600" />
              <div>
                <p className="text-xs font-semibold text-emerald-800">Đơn hàng đã giao thành công</p>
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

            <button type="button" disabled={!canComplete || isSubmitting}
              onClick={() => openDialog('complete', canComplete)}
              className={PRIMARY_BUTTON}>
              <CheckCircle2 size={16} /> Hoàn thành đơn hàng
            </button>
          </>
        )}

        {/* Đơn hàng đã hoàn thành */}
        {isCompleted && (
          <div className="flex items-start gap-2 rounded-md bg-emerald-50 p-3">
            <CheckCircle2 size={17} className="shrink-0 text-emerald-600" />
            <div>
              <p className="text-xs font-semibold text-emerald-800">Đơn hàng đã hoàn thành</p>
              <p className="mt-1 text-[11px] leading-relaxed text-emerald-700">
                Đơn hàng đã hoàn tất quá trình giao hàng và thanh toán.
              </p>
            </div>
          </div>
        )}

        {/* GHN đang vận chuyển hàng hoàn về cửa hàng */}
        {isReturning && !shipmentReturned && (
          <div className="flex items-start gap-2 rounded-md bg-orange-50 p-3">
            <RotateCcw size={17} className="shrink-0 text-orange-600" />
            <div>
              <p className="text-xs font-semibold text-orange-800">Đang xử lý hoàn hàng</p>
              <p className="mt-1 text-[11px] leading-relaxed text-orange-700">
                Chờ vận đơn được GHN xác nhận hoàn về và đủ điều kiện kiểm nhận.
                Chưa thực hiện nhập lại kho.
              </p>
            </div>
          </div>
        )}

        {/* GHN đã hoàn hàng, chờ cửa hàng kiểm nhận */}
        {isReturning && shipmentReturned && (
          <>
            <div className="flex items-start gap-2 rounded-md border border-purple-100 bg-purple-50 p-3">
              <PackageOpen size={17} className="shrink-0 text-purple-600" />
              <div>
                <p className="text-xs font-semibold text-purple-800">Chờ kiểm nhận hàng hoàn</p>
                <p className="mt-1 text-[11px] leading-relaxed text-purple-700">
                  GHN đã xác nhận hoàn hàng. Vui lòng kiểm tra từng serial trước khi nhập lại kho.
                </p>
              </div>
            </div>

            {!canReceive && !orderFetching && returnBlockedReason && (
              <p className="flex items-start gap-1.5 rounded-md bg-amber-50 p-3 text-[11px] text-amber-700">
                <AlertCircle size={14} className="shrink-0" />
                {returnBlockedReason}
              </p>
            )}

            <button type="button" disabled={!canReceive || isSubmitting}
              onClick={() => openDialog('receive-return', canReceive)}
              className={PRIMARY_BUTTON}>
              <PackageCheck size={16} /> Kiểm nhận hàng hoàn
            </button>
          </>
        )}

        {/* Đơn hàng đã kiểm nhận hoàn tất */}
        {isReturned && (
          <div className="flex items-start gap-2 rounded-md border border-emerald-100 bg-emerald-50 p-3">
            <CheckCircle2 size={17} className="shrink-0 text-emerald-600" />
            <div>
              <p className="text-xs font-semibold text-emerald-800">Đã kiểm nhận hàng hoàn</p>
              <p className="mt-1 text-[11px] leading-relaxed text-emerald-700">
                Đơn hàng đã hoàn tất kiểm nhận. Xem kết quả xử lý tại danh sách sản phẩm và serial.
              </p>
            </div>
          </div>
        )}

        {/* Đơn hàng đã hủy */}
        {isCancelled && (
          <div className="rounded-md border border-red-100 bg-red-50 p-3">
            <p className="text-xs font-semibold text-red-700">Đơn hàng đã hủy</p>
            {order.cancellationReason && (
              <p className="mt-1 break-words text-xs text-red-600">{order.cancellationReason}</p>
            )}
          </div>
        )}

        {/* Thông báo xử lý thanh toán sau hủy hoặc hoàn hàng */}
        {(isCancelled || isReturned) && (
          <>
            {order.paymentStatus === 'REFUND_PENDING' && (
              <div className="rounded-md border border-amber-100 bg-amber-50 p-3">
                <p className="text-xs font-semibold text-amber-800">Đang chờ hoàn tiền</p>
                <p className="mt-1 text-[11px] leading-relaxed text-amber-700">
                  Hệ thống đã ghi nhận yêu cầu hoàn tiền. Giao dịch hoàn tiền chưa hoàn tất.
                </p>
              </div>
            )}

            {order.paymentStatus === 'REFUNDED' && (
              <p className="rounded-md bg-emerald-50 p-3 text-xs text-emerald-700">
                Đã hoàn tiền thành công.
              </p>
            )}

            {order.paymentStatus === 'PARTIALLY_REFUNDED' && (
              <p className="rounded-md bg-purple-50 p-3 text-xs text-purple-700">
                Đã hoàn tiền một phần. Cần theo dõi kết quả thanh toán.
              </p>
            )}

            {isReturned && order.paymentMethod === 'COD' && order.paymentStatus === 'CANCELLED' && (
              <p className="rounded-md bg-stone-50 p-3 text-xs text-stone-600">
                Thanh toán COD đã hủy. Không phát sinh hoàn tiền.
              </p>
            )}
          </>
        )}

        {/* Không có thao tác khả dụng */}
        {!isPending && !isConfirmed && !isShipping && !isDelivered &&
          !isCompleted && !isReturning && !isReturned && !isCancelled &&
          order.status !== 'PENDING_PAYMENT' && (
            <p className="rounded-md bg-stone-50 p-3 text-xs text-stone-500">
              Không có thao tác khả dụng ở trạng thái hiện tại.
            </p>
          )}
      </div>

      {/* Hộp thoại xác nhận đơn hàng */}
      {activeDialog === 'confirm' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div role="dialog" aria-modal="true" aria-labelledby="confirm-order-title"
            className="w-full max-w-sm rounded-xl bg-white p-5 shadow-xl">
            <CheckCircle2 size={30} strokeWidth={1.5} className="text-[#9a7b3c]" />

            <h3 id="confirm-order-title" className="mt-3 font-display text-xl text-[#0f1f3d]">
              Xác nhận đơn hàng?
            </h3>

            <p className="mt-2 text-xs leading-relaxed text-stone-500">
              Bạn có chắc chắn muốn xác nhận đơn <b>#{order.orderCode}</b>?
            </p>

            {confirmOrder.isError && (
              <p role="alert" className="mt-3 rounded-md bg-red-50 p-3 text-xs text-red-700">
                {confirmOrder.error.message}
              </p>
            )}

            <div className="mt-5 grid grid-cols-2 gap-2">
              <button type="button" disabled={isSubmitting} onClick={closeDialog}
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

      {/* Hộp thoại hủy đơn hàng */}
      {activeDialog === 'cancel' && (
        <OrderCancelDialog
          orderCode={order.orderCode}
          audience="admin"
          isPaid={isVnpayPaid}
          isSubmitting={isSubmitting}
          canCancel={canCancel}
          error={cancelOrder.error?.message}
          onClose={closeDialog}
          onConfirm={handleCancel}
        />
      )}

      {/* Hộp thoại hoàn thành đơn hàng */}
      {activeDialog === 'complete' && (
        <OrderCompleteDialog
          orderCode={order.orderCode}
          audience="admin"
          isSubmitting={isSubmitting}
          canComplete={canComplete}
          error={completeOrder.error?.message}
          onClose={closeDialog}
          onConfirm={handleComplete}
        />
      )}

      {/* Hộp thoại kiểm nhận hàng hoàn */}
      {activeDialog === 'receive-return' && (
        <AdminOrderReturnDialog
          order={order}
          isSubmitting={isSubmitting}
          canReceive={canReceive}
          error={receiveReturn.error?.message}
          onClose={closeDialog}
          onConfirm={handleReceiveReturn}
        />
      )}
    </section>
  );
}