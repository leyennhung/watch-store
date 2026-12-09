import Link from 'next/link';
import { OrderStatusBadge, PaymentStatusBadge } from '@/features/orders/components/OrderStatusBadge';
import OrderPagination from '@/features/orders/components/OrderPagination';
import type { OrderPageResponse } from '@/features/orders/types/order.type';
import { formatVND } from '@/lib/format';

const dateFormat = new Intl.DateTimeFormat('vi-VN', { dateStyle: 'short', timeStyle: 'short' });

export default function CustomerOrders({ orders, loading, error, onRetry, onPageChange }: {
  orders: OrderPageResponse | undefined;
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  onPageChange: (page: number) => void;
}) {
  return (
    <section className="overflow-hidden rounded-xl border border-stone-200 bg-white">
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200 px-4 py-4">
        <h2 className="font-display text-xl text-[#0f1f3d]">Lịch sử mua hàng</h2>
        {orders && <span className="text-xs text-stone-600">{orders.totalElements} đơn hàng</span>}
      </header>
      {loading ? <p role="status" className="p-4 text-sm text-stone-600">Đang tải đơn hàng…</p>
        : error ? <div role="alert" className="flex flex-wrap justify-between gap-3 p-4 text-sm text-red-700">
          {error}<button type="button" onClick={onRetry} className="underline">Thử lại</button>
        </div> : !orders?.data.length ? <p className="p-4 text-sm text-stone-600">Khách hàng chưa có đơn hàng.</p> : (
          <>
            <table className="block w-full table-fixed text-left text-xs lg:table">
              <thead className="sr-only bg-[#f6f2e9] text-stone-600 lg:not-sr-only lg:table-header-group">
                <tr>{['Mã đơn / Ngày đặt', 'Sản phẩm', 'Thanh toán', 'Trạng thái', 'Tổng đơn'].map(label => (
                  <th key={label} scope="col" className="px-3 py-2.5 font-semibold">{label}</th>
                ))}</tr>
              </thead>
              <tbody className="block divide-y divide-stone-100 lg:table-row-group">
                {orders.data.map(order => (
                  <tr key={order.orderId} className="grid grid-cols-2 gap-3 p-3 lg:table-row lg:p-0">
                    <th scope="row" className="col-span-2 min-w-0 [overflow-wrap:anywhere] lg:px-3 lg:py-3">
                      <Link href={'/admin/orders/' + encodeURIComponent(order.orderId)} className="text-[#0f1f3d] hover:underline">
                        {order.orderCode}
                      </Link>
                      <span className="mt-1 block font-normal text-stone-600">{dateFormat.format(new Date(order.createdAt))}</span>
                    </th>
                    <td className="min-w-0 [overflow-wrap:anywhere] lg:px-3 lg:py-3">
                      {order.items.slice(0, 2).map(item => (
                        <span className="block" key={item.orderItemId}>{item.productName} × {item.quantity}</span>
                      ))}
                      {order.items.length > 2 && <span className="text-stone-600">+{order.items.length - 2} sản phẩm khác</span>}
                    </td>
                    <td className="min-w-0 lg:px-3 lg:py-3">
                      <span className="mb-1 block">{order.paymentMethod === 'VNPAY' ? 'VNPay' : 'COD'}</span>
                      <PaymentStatusBadge status={order.paymentStatus} />
                    </td>
                    <td className="lg:px-3 lg:py-3"><OrderStatusBadge status={order.status} /></td>
                    <td className="min-w-0 break-words font-semibold tabular-nums lg:px-3 lg:py-3">{formatVND(order.totalAmount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="px-4">
              <OrderPagination page={orders.page} size={orders.size} totalElements={orders.totalElements}
                onPageChange={onPageChange} />
            </div>
          </>
        )}
    </section>
  );
}
