import Link from 'next/link';
import { RotateCcw, PackageCheck, Clock, Star } from 'lucide-react';
import type { OrderListResponse } from '../types/order.type';
import { OrderStatusBadge, PaymentStatusBadge } from './OrderStatusBadge';
import OrderItemList from './OrderItemList';
import { formatOrderDate, formatOrderPrice } from '../utils/order-format';
import { PAYMENT_METHOD_LABEL } from '../utils/order-status';

type Props = {
  order: OrderListResponse;
};

export default function OrderCard({ order }: Props) {
  const detailUrl = `/orders/${encodeURIComponent(order.orderId)}`;
  const paymentUrl = `/payment/result?orderId=${encodeURIComponent(order.orderId)}`;
  const reviewItem = order.items.find(item => item.canReview && item.reviewId == null);

  // Kiểm tra khả năng tiếp tục thanh toán VNPay.
  const canContinuePayment = order.paymentMethod === 'VNPAY' &&
    order.status === 'PENDING_PAYMENT' && order.paymentStatus === 'PENDING';

  // Kiểm tra đơn hàng đã giao và thanh toán đầy đủ.
  const awaitingCompletion = order.status === 'DELIVERED' &&
    order.paymentStatus === 'PAID';

  // Kiểm tra trạng thái hoàn hàng và hoàn tiền.
  const isReturning = order.status === 'RETURNING';
  const isReturned = order.status === 'RETURNED';
  const refundPending = order.paymentStatus === 'REFUND_PENDING';

  return (
    <article className="overflow-hidden rounded-lg border border-gray-200 bg-white">
      {/* Thông tin chung */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-5 py-4">
        <div>
          <Link href={detailUrl}
            className="text-sm font-semibold text-gray-900 hover:text-[#9a7b3c]">
            {order.orderCode}
          </Link>
          <p className="mt-1 text-xs text-gray-500">
            Ngày đặt: {formatOrderDate(order.createdAt)}
          </p>
        </div>
        <OrderStatusBadge status={order.status} />
      </div>

      {/* Danh sách sản phẩm */}
      <div className="px-5">
        <OrderItemList items={order.items} />
      </div>

      {/* Thông báo hoàn hàng */}
      {(isReturning || isReturned) && (
        <div className={`mx-5 mb-4 flex items-start gap-2 rounded-lg p-3 text-xs ${
          isReturning ? 'bg-amber-50 text-amber-700' : 'bg-stone-50 text-stone-600'
        }`}>
          {isReturning
            ? <RotateCcw size={17} className="shrink-0" />
            : <PackageCheck size={17} className="shrink-0" />}

          <div>
            <p className="font-semibold">
              {isReturning ? 'Đơn hàng đang được hoàn về' : 'Đã kiểm nhận hàng hoàn'}
            </p>
            <p className="mt-1 text-[11px] leading-relaxed">
              {isReturning
                ? 'Đơn hàng đang trong quá trình hoàn hàng và kiểm nhận.'
                : 'Cửa hàng đã hoàn tất xử lý hàng hoàn.'}
            </p>
          </div>
        </div>
      )}

      {/* Thông báo chờ hoàn tiền */}
      {refundPending && (
        <div className="mx-5 mb-4 flex items-center gap-2 rounded-md bg-amber-50 p-3 text-xs text-amber-700">
          <Clock size={15} className="shrink-0" />
          Khoản thanh toán đang chờ xử lý hoàn tiền.
        </div>
      )}

      {/* Thanh toán và tổng tiền */}
      <div className="border-t border-gray-100 px-5 py-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-2">
            <p className="text-xs text-gray-500">
              {PAYMENT_METHOD_LABEL[order.paymentMethod]}
            </p>
            <PaymentStatusBadge status={order.paymentStatus} />
          </div>

          <div className="text-right">
            <p className="text-xs text-gray-500">
              Tổng giá trị đơn hàng ({order.totalQuantity} sản phẩm)
            </p>
            <p className="mt-1 text-xl font-semibold text-[#9a7b3c]">
              {formatOrderPrice(order.totalAmount)}
            </p>
          </div>
        </div>

        {/* Các hành động */}
        <div className="mt-4 flex flex-wrap justify-end gap-2">
          <Link href={detailUrl}
            className={`rounded px-5 py-2.5 text-sm font-medium transition-colors ${
              awaitingCompletion
                ? 'bg-[#0f1f3d] text-white hover:bg-[#1b3052]'
                : 'border border-gray-300 text-gray-700 hover:border-[#9a7b3c] hover:text-[#9a7b3c]'
            }`}>
            {awaitingCompletion
              ? 'Kiểm tra và xác nhận'
              : isReturning || isReturned
                ? 'Chi tiết hoàn hàng'
                : 'Xem chi tiết'}
          </Link>

          {reviewItem && (
            <Link href={`${detailUrl}#review-item-${reviewItem.orderItemId}`}
              className="inline-flex items-center gap-2 rounded bg-[#0f1f3d] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#203556]">
              <Star size={16} className="fill-[#e3bd70] text-[#e3bd70]" aria-hidden="true" />
              Đánh giá
            </Link>
          )}

          {canContinuePayment && (
            <Link href={paymentUrl}
              className="rounded bg-[#9a7b3c] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#826731]">
              Tiếp tục thanh toán
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
