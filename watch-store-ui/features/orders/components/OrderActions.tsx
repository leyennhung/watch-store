'use client';

import { useState } from 'react';
import { CircleX, PackageCheck, Truck, CheckCircle2, Clock, RotateCcw, } from 'lucide-react';
import { useOrderActions } from '../hooks/useOrderActions';
import { useCustomerOrderReturnRequest } from '../hooks/useOrderReturnRequest';
import type { OrderDetailResponse } from '../types/order.type';
import { canCancelCustomerOrder, canCompleteOrder } from '../utils/order-policy';
import { formatOrderDate } from '../utils/order-format';
import OrderCancelDialog from './shared/OrderCancelDialog';
import OrderCompleteDialog from './shared/OrderCompleteDialog';
import CustomerOrderReturnRequest from './CustomerOrderReturnRequest';

type Props = {
  userId: string;
  order: OrderDetailResponse;
  orderFetching?: boolean;
};

export default function OrderActions({
  userId, order, orderFetching = false,
}: Props) {
  const [cancelOpen, setCancelOpen] = useState(false);
  const [completeOpen, setCompleteOpen] = useState(false);
  const [returnOpen, setReturnOpen] = useState(false);

  const { cancelOrder, completeOrder, resetActions, isSubmitting } =
    useOrderActions(userId, order.orderId);
  const { request: returnRequest, create: createReturn } =
    useCustomerOrderReturnRequest(userId, order.orderId);
  const returnStatus = returnRequest.data?.status;
  const hasActiveReturn = returnStatus === 'REQUESTED' || returnStatus === 'APPROVED';

  // Kiểm tra trạng thái đơn hàng và thanh toán.
  const isVnpayPaid = order.paymentMethod === 'VNPAY' &&
    order.paymentStatus === 'PAID';

  const isShipping = order.status === 'SHIPPING';
  const isDelivered = order.status === 'DELIVERED';
  const isCompleted = order.status === 'COMPLETED';
  const isReturning = order.status === 'RETURNING';
  const isReturned = order.status === 'RETURNED';
  const isReturnFlow = isReturning || isReturned;

  // Không cho phép hủy hoặc hoàn thành khi đơn hàng đang hoàn trả.
  const allowCancel = !isReturnFlow && canCancelCustomerOrder(order);
  const allowComplete = !isReturnFlow && canCompleteOrder(order);

  const canCancel = !orderFetching && allowCancel;
  const returnFormActive = returnOpen && !returnRequest.data;
  const canComplete = allowComplete && !orderFetching && !returnFormActive
    && !createReturn.isPending && returnRequest.isSuccess && !returnRequest.isFetching
    && !hasActiveReturn;

  // Mở hộp thoại hủy đơn hàng.
  function openCancel() {
    if (!canCancel || isSubmitting) return;

    resetActions();
    setCancelOpen(true);
  }

  // Gửi yêu cầu hủy đơn hàng.
  function handleCancel(reason: string) {
    if (!canCancel || isSubmitting) return;

    cancelOrder.mutate({ reason }, {
      onSuccess: () => setCancelOpen(false),
    });
  }

  // Đóng hộp thoại hủy đơn hàng.
  function closeCancel() {
    if (isSubmitting) return;

    setCancelOpen(false);
    cancelOrder.reset();
  }

  // Mở hộp thoại xác nhận đã nhận hàng.
  function openComplete() {
    if (!canComplete || isSubmitting) return;

    resetActions();
    setCompleteOpen(true);
  }

  // Gửi yêu cầu hoàn thành đơn hàng.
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

  // Không hiển thị khu vực thao tác nếu không có nghiệp vụ phù hợp.
  if (!allowCancel && !isShipping && !isDelivered &&
    !isCompleted && !isReturnFlow &&
    !cancelOpen && !completeOpen) return null;

  return (
    <section className="rounded-xl border border-stone-200 bg-white p-4">
      <h2 className="font-display text-lg text-[#0f1f3d]">
        Thao tác đơn hàng
      </h2>

      {/* Hủy đơn hàng trước khi cửa hàng xác nhận */}
      {allowCancel && (
        <>
          <p className="mt-1 text-xs text-stone-500">
            Bạn có thể hủy đơn trước khi cửa hàng xác nhận.
          </p>

          <button type="button" disabled={!canCancel || isSubmitting}
            onClick={openCancel}
            className="mt-3 flex h-10 w-full items-center justify-center gap-2 rounded-md border border-red-200 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50">
            <CircleX size={16} /> Hủy đơn hàng
          </button>
        </>
      )}

      {/* Đơn hàng đang được vận chuyển */}
      {isShipping && (
        <div className="mt-3 flex items-start gap-2 rounded-lg bg-blue-50 p-3">
          <Truck size={18} className="shrink-0 text-blue-600" />
          <div>
            <p className="text-xs font-semibold text-blue-800">
              Đơn hàng đang được giao
            </p>
            <p className="mt-1 text-[11px] leading-relaxed text-blue-700">
              Bạn có thể xác nhận đã nhận hàng sau khi hệ thống ghi nhận
              giao hàng thành công và thanh toán đầy đủ.
            </p>
          </div>
        </div>
      )}

      {/* Đơn hàng đã giao thành công */}
      {isDelivered && (
        <div className="mt-3 space-y-3">
          <div className="flex items-start gap-2 rounded-lg bg-emerald-50 p-3">
            <PackageCheck size={19} className="shrink-0 text-emerald-600" />
            <div>
              <p className="text-xs font-semibold text-emerald-800">
                Đơn hàng đã được giao
              </p>
              <p className="mt-1 text-[11px] leading-relaxed text-emerald-700">
                Vui lòng kiểm tra sản phẩm trước khi xác nhận đã nhận hàng.
              </p>
            </div>
          </div>

          {/* Chờ hệ thống ghi nhận thanh toán */}
          {order.paymentStatus !== 'PAID' && (
            <div className="flex items-start gap-2 rounded-md bg-amber-50 p-3">
              <Clock size={16} className="shrink-0 text-amber-600" />
              <p className="text-xs leading-relaxed text-amber-700">
                Thanh toán chưa đủ điều kiện hoàn tất đơn hàng.
                Vui lòng chờ hệ thống cập nhật.
              </p>
            </div>
          )}

          {/* Cảnh báo dữ liệu giao hàng chưa đầy đủ */}
          {order.paymentStatus === 'PAID' && !allowComplete && (
            <p className="rounded-md bg-amber-50 p-3 text-xs text-amber-700">
              Đơn hàng chưa đủ điều kiện hoàn tất.
              Vui lòng tải lại dữ liệu hoặc liên hệ cửa hàng.
            </p>
          )}

          {hasActiveReturn && (
            <p role="status" className="rounded-md bg-amber-50 p-3 text-xs text-amber-800">
              Đơn đang có yêu cầu hoàn hàng. Bạn có thể xác nhận đã nhận hàng nếu cửa hàng từ chối yêu cầu.
            </p>
          )}

          {allowComplete && !hasActiveReturn && returnRequest.isError && (
            <p role="alert" className="rounded-md bg-amber-50 p-3 text-xs text-amber-800">
              Chưa kiểm tra được yêu cầu hoàn hàng.{' '}
              <button type="button" disabled={returnRequest.isFetching || isSubmitting}
                className="font-semibold underline disabled:opacity-50"
                onClick={() => void returnRequest.refetch()}>
                Thử lại
              </button>
            </p>
          )}

          <button type="button" disabled={!canComplete || isSubmitting}
            onClick={openComplete}
            className="flex h-10 w-full items-center justify-center gap-2 rounded-md bg-[#0f1f3d] text-xs font-semibold text-white hover:bg-[#1b3052] disabled:cursor-not-allowed disabled:opacity-50">
            <PackageCheck size={16} /> Xác nhận đã nhận hàng
          </button>
        </div>
      )}

      {/* Đơn hàng đã hoàn thành */}
      {isCompleted && (
        <div className="mt-3 flex items-start gap-2 rounded-lg bg-emerald-50 p-3">
          <CheckCircle2 size={19} className="shrink-0 text-emerald-600" />
          <div>
            <p className="text-xs font-semibold text-emerald-800">
              Đơn hàng đã hoàn tất
            </p>

            {order.completedAt && (
              <p className="mt-1 text-[11px] text-emerald-700">
                Hoàn tất lúc: {formatOrderDate(order.completedAt)}
              </p>
            )}

            <p className="mt-1 text-[11px] leading-relaxed text-emerald-700">
              Cảm ơn bạn đã mua hàng tại WINNIEE.
            </p>
          </div>
        </div>
      )}
      {/* Đơn hàng đang được hoàn trả */}
      {isReturning && (
        <div className="mt-3 flex items-start gap-2 rounded-lg bg-amber-50 p-3">
          <RotateCcw size={18} className="shrink-0 text-amber-600" />
          <div>
            <p className="text-xs font-semibold text-amber-800">
              Đang xử lý hoàn hàng
            </p>
            <p className="mt-1 text-[11px] leading-relaxed text-amber-700">
              Đơn hàng đang được xử lý hoàn về cửa hàng.
              Bạn không cần thực hiện thêm thao tác trên đơn hàng.
            </p>
          </div>
        </div>
      )}

      {/* Đơn hàng đã hoàn tất kiểm nhận */}
      {isReturned && (
        <div className="mt-3 flex items-start gap-2 rounded-lg bg-stone-50 p-3">
          <PackageCheck size={19} className="shrink-0 text-[#9a7b3c]" />
          <div>
            <p className="text-xs font-semibold text-[#0f1f3d]">
              Đã xử lý hàng hoàn
            </p>
            <p className="mt-1 text-[11px] leading-relaxed text-stone-600">
              {order.paymentStatus === 'REFUND_PENDING'
                ? 'Hàng hoàn đã được kiểm nhận. Vui lòng theo dõi tiến trình hoàn tiền.'
                : order.paymentStatus === 'CANCELLED'
                  ? 'Hàng hoàn đã được kiểm nhận và thanh toán đã được hủy.'
                  : 'Cửa hàng đã hoàn tất kiểm nhận hàng hoàn.'}
            </p>
          </div>
        </div>
      )}

      <CustomerOrderReturnRequest
        order={order}
        request={returnRequest}
        create={createReturn}
        isFormOpen={returnOpen}
        onFormOpenChange={setReturnOpen}
        disabled={orderFetching || isSubmitting || completeOpen}
      />

      {/* Hộp thoại hủy đơn hàng dùng chung */}
      {cancelOpen && !isReturnFlow && (
        <OrderCancelDialog
          orderCode={order.orderCode} audience="customer"
          isPaid={isVnpayPaid} isSubmitting={isSubmitting}
          canCancel={canCancel} error={cancelOrder.error?.message}
          onClose={closeCancel} onConfirm={handleCancel}
        />
      )}

      {/* Hộp thoại xác nhận hoàn thành dùng chung */}
      {completeOpen && !isReturnFlow &&(
        <OrderCompleteDialog
          orderCode={order.orderCode} audience="customer"
          isSubmitting={isSubmitting} canComplete={canComplete}
          error={completeOrder.error?.message}
          onClose={closeComplete} onConfirm={handleComplete}
        />
      )}
    </section>
  );
}
