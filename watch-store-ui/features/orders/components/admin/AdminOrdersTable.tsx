import Link from 'next/link';
import { ArrowUpRight, Package, Eye, Inbox } from 'lucide-react';
import type { AdminOrderListResponse } from '../../types/order-admin.type';
import type { OrderStatus } from '../../types/order.type';
import type { PaymentStatus } from '@/features/payment/types/payment.type';
import { formatOrderDate, formatOrderPrice } from '../../utils/order-format';

type StatusInfo = { label: string; cls: string };

export const ADMIN_ORDER_STATUS: Record<OrderStatus, StatusInfo> = {
  PENDING_PAYMENT: { label: 'Chờ thanh toán', cls: 'bg-amber-100 text-amber-800' },
  PENDING_CONFIRMATION: { label: 'Chờ xác nhận', cls: 'bg-orange-100 text-orange-800' },
  CONFIRMED: { label: 'Đã xác nhận', cls: 'bg-blue-100 text-blue-800' },
  SHIPPING: { label: 'Đang vận chuyển', cls: 'bg-indigo-100 text-indigo-800' },
  DELIVERED: { label: 'Đã giao hàng', cls: 'bg-teal-100 text-teal-800' },
  COMPLETED: { label: 'Hoàn thành', cls: 'bg-emerald-100 text-emerald-800' },
  CANCELLED: { label: 'Đã hủy', cls: 'bg-red-100 text-red-800' },
  EXPIRED: { label: 'Hết hạn', cls: 'bg-stone-100 text-stone-600' },
  RETURNING: { label: 'Đang hoàn đơn', cls: 'bg-purple-100 text-purple-800' },
  RETURNED: { label: 'Đã hoàn đơn', cls: 'bg-purple-100 text-purple-800' },
};

export const ADMIN_PAYMENT_STATUS: Record<PaymentStatus, StatusInfo> = {
  UNPAID: { label: 'Chưa thanh toán', cls: 'bg-stone-100 text-stone-600' },
  PENDING: { label: 'Chờ thanh toán', cls: 'bg-amber-100 text-amber-800' },
  PAID: { label: 'Đã thanh toán', cls: 'bg-emerald-100 text-emerald-800' },
  FAILED: { label: 'Thất bại', cls: 'bg-red-100 text-red-800' },
  CANCELLED: { label: 'Đã hủy', cls: 'bg-red-100 text-red-800' },
  EXPIRED: { label: 'Hết hạn', cls: 'bg-stone-100 text-stone-600' },
  REFUND_PENDING: { label: 'Chờ hoàn tiền', cls: 'bg-amber-100 text-amber-800' },
  PARTIALLY_REFUNDED: { label: 'Hoàn tiền một phần', cls: 'bg-purple-100 text-purple-800' },
  REFUNDED: { label: 'Đã hoàn tiền', cls: 'bg-purple-100 text-purple-800' },
};

export const ADMIN_PAYMENT_METHOD = {
  COD: 'Thanh toán COD',
  VNPAY: 'VNPay',
} as const;

type Props = {
  rows: AdminOrderListResponse[];
};

export default function AdminOrdersTable({ rows }: Props) {
  return (
    <div data-admin-table-container className="min-w-0 w-full">
      <table data-admin-fit-table className="w-full text-left text-xs">
        <thead>
          <tr className="border-b border-stone-200 bg-[#f6f2e9] text-[10px] uppercase tracking-wider text-stone-500">
            {['Mã đơn & thời gian', 'Khách hàng', 'Người nhận hàng', 'Sản phẩm', 'Tổng giá trị', 'Thanh toán', 'Trạng thái đơn', 'Hành động'].map(label => (
              <th key={label} className="whitespace-nowrap px-4 py-3.5 font-semibold">{label}</th>
            ))}
          </tr>
        </thead>

        <tbody className="divide-y divide-stone-100">
          {rows.map(order => {
            const status = ADMIN_ORDER_STATUS[order.status];
            const payment = ADMIN_PAYMENT_STATUS[order.paymentStatus];
            const detailUrl = `/admin/orders/${encodeURIComponent(order.orderId)}`;

            return (
              <tr key={order.orderId} className="align-top transition-colors hover:bg-[#fbf8f2]">
                {/* Mã đơn và thời gian đặt hàng */}
                <td data-admin-cell="Mã đơn và thời gian" className="px-4 py-4">
                  <Link href={detailUrl} className="inline-flex items-center gap-1 font-semibold text-[#0f1f3d] hover:text-[#9a7b3c]">
                    #{order.orderCode}<ArrowUpRight size={13} />
                  </Link>
                  <p className="mt-1 whitespace-nowrap text-[11px] text-stone-500">{formatOrderDate(order.createdAt)}</p>
                </td>

                {/* Tài khoản khách hàng đặt đơn */}
                <td data-admin-cell="Khách hàng" className="px-4 py-4">
                  <p className="font-semibold text-[#0f1f3d]">{order.customer.fullName}</p>
                  <p className="mt-1 max-w-[180px] break-all text-[11px] text-stone-500">{order.customer.email}</p>
                </td>

                {/* Thông tin người nhận tại thời điểm đặt hàng */}
                <td data-admin-cell="Người nhận hàng" className="px-4 py-4">
                  <p className="font-medium text-stone-800">{order.recipientName}</p>
                  <p className="mt-1 whitespace-nowrap text-[11px] text-stone-500">{order.recipientPhone}</p>
                </td>

                {/* API danh sách chỉ trả tổng số lượng sản phẩm */}
                <td data-admin-cell="Sản phẩm" className="px-4 py-4">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#f6f2e9] text-[#9a7b3c]">
                      <Package size={19} strokeWidth={1.7} />
                    </div>
                    <div>
                      <p className="whitespace-nowrap font-semibold text-[#0f1f3d]">{order.totalQuantity} sản phẩm</p>
                      <Link href={detailUrl} className="mt-1 inline-block whitespace-nowrap text-[10px] text-[#9a7b3c] hover:underline">Xem sản phẩm</Link>
                    </div>
                  </div>
                </td>

                {/* Tổng giá trị do Backend tính toán */}
                <td data-admin-cell="Tổng giá trị" className="whitespace-nowrap px-4 py-4">
                  <p className="font-semibold text-[#0f1f3d]">{formatOrderPrice(order.totalAmount)}</p>
                  <p className="mt-1 text-[10px] text-stone-500">Phí giao: {formatOrderPrice(order.shippingFee)}</p>
                  {order.discountAmount > 0 && (
                    <p className="mt-1 text-[10px] text-emerald-700">Giảm: {formatOrderPrice(order.discountAmount)}</p>
                  )}
                </td>

                {/* Phương thức và trạng thái thanh toán */}
                <td data-admin-cell="Thanh toán" className="px-4 py-4">
                  <p className="whitespace-nowrap font-medium text-stone-700">{ADMIN_PAYMENT_METHOD[order.paymentMethod]}</p>
                  <span className={`mt-1.5 inline-block rounded px-2 py-1 text-[10px] font-medium ${payment.cls}`}>
                    {payment.label}
                  </span>
                </td>

                {/* Trạng thái vận hành đơn hàng */}
                <td data-admin-cell="Trạng thái đơn" className="px-4 py-4">
                  <span className={`inline-block whitespace-nowrap rounded px-2.5 py-1.5 text-[10px] font-semibold ${status.cls}`}>
                    {status.label}
                  </span>
                </td>

                {/* Điều hướng đến chi tiết bằng UUID */}
                <td data-admin-cell="Hành động" className="px-4 py-4">
                  <Link href={detailUrl} className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded border border-stone-300 px-3 py-2 text-[11px] font-semibold text-[#0f1f3d] transition-colors hover:border-[#0f1f3d] hover:bg-[#0f1f3d] hover:text-white">
                    <Eye size={14} /> Chi tiết
                  </Link>
                </td>
              </tr>
            );
          })}

          {!rows.length && (
            <tr>
              <td colSpan={8} className="px-4 py-16 text-center">
                <Inbox size={36} strokeWidth={1.3} className="mx-auto text-stone-300" />
                <p className="mt-3 font-semibold text-stone-600">Không tìm thấy đơn hàng</p>
                <p className="mt-1 text-[11px] text-stone-400">Thử thay đổi từ khóa hoặc điều kiện lọc.</p>
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}