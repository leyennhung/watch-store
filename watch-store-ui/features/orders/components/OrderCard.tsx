import Link from 'next/link';
import type { OrderListResponse } from '../types/order.type';
import {OrderStatusBadge, PaymentStatusBadge} from './OrderStatusBadge';
import OrderItemList from './OrderItemList';
import {formatOrderDate, formatOrderPrice} from '../utils/order-format';
import { PAYMENT_METHOD_LABEL } from '../utils/order-status';

type Props = {
  order: OrderListResponse;
};

export default function OrderCard({ order }: Props) {
  const detailUrl = `/orders/${encodeURIComponent(order.orderId)}`;

  const paymentUrl = `/payment/result?orderId=${encodeURIComponent(order.orderId)}`;

  // Kiểm tra đơn hàng đang chờ thanh toán VNPay.
    const canContinuePayment =
    order.paymentMethod === 'VNPAY' &&
    order.status === 'PENDING_PAYMENT' &&
    order.paymentStatus === 'PENDING';

  // Kiểm tra đơn hàng đã giao và thanh toán đầy đủ.
  const awaitingCompletion = order.status === 'DELIVERED' && order.paymentStatus === 'PAID';

  return (
    <article className="overflow-hidden rounded-lg border border-gray-200 bg-white">
      {/* Thông tin chung */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-5 py-4">
        <div>
          <Link
            href={detailUrl}
            className="text-sm font-semibold text-gray-900 hover:text-[#9a7b3c]"
          >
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
              Tổng tiền ({order.totalQuantity} sản phẩm)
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
            {awaitingCompletion ? 'Kiểm tra và xác nhận' : 'Xem chi tiết'}
          </Link>

          {canContinuePayment && (
            <Link
              href={paymentUrl}
              className="rounded bg-[#9a7b3c] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#826731]"
            >
              Tiếp tục thanh toán
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}