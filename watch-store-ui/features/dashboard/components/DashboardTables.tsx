import type { ReactNode } from 'react';
import Link from 'next/link';
import { OrderStatusBadge } from '@/features/orders/components/OrderStatusBadge';
import InventoryStatusBadge from '@/features/inventory/components/InventoryStatusBadge';
import type { DashboardOverview } from '../types/dashboard.type';
import { dashboardCount, dashboardDate } from '../utils/dashboard-display';
import { DashboardProductCell } from './DashboardOperations';

const paymentLabels = { COD: 'COD', VNPAY: 'VNPay' };
const productStatuses = {
  ACTIVE: { label: 'Đang bán', style: 'bg-emerald-50 text-emerald-800' },
  INACTIVE: { label: 'Tạm ẩn', style: 'bg-stone-100 text-stone-700' },
  DRAFT: { label: 'Bản nháp', style: 'bg-amber-50 text-amber-800' },
  OUT_OF_STOCK: { label: 'Hết hàng', style: 'bg-red-50 text-red-700' },
};

function DashboardTable({ title, note, headings, rows, empty }: {
  title: string;
  note?: string;
  headings: string[];
  rows: { id: string | number; cells: ReactNode[] }[];
  empty: string;
}) {
  return (
    <section className="min-w-0 overflow-hidden rounded-xl border border-stone-200 bg-white">
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 sm:px-5">
        <h2 className="font-display text-xl">{title}</h2>
        {note && <span className="rounded-md bg-[#f4efe4] px-2 py-1 text-[11px] text-[#795a2b]">{note}</span>}
      </div>
      {rows.length ? (
        <table aria-label={title} className="block w-full table-fixed text-left text-xs xl:table">
          <thead className="sr-only bg-[#f6f2e9] text-[10px] uppercase tracking-wider text-stone-600 xl:not-sr-only xl:table-header-group">
            <tr>{headings.map((label, index) => (
              <th key={label} scope="col" className={'px-2 py-2.5 font-semibold ' + (index === 0 ? 'w-1/4' : '')}>{label}</th>
            ))}</tr>
          </thead>
          <tbody className="block divide-y divide-stone-100 xl:table-row-group">
            {rows.map(row => (
              <tr key={row.id} className="grid grid-cols-2 items-center gap-2 p-3 hover:bg-[#fbf8f2] sm:grid-cols-3 xl:table-row xl:p-0">
                <th scope="row" className="col-span-2 min-w-0 text-left font-semibold [overflow-wrap:anywhere] sm:col-span-3 xl:px-2 xl:py-3">
                  {row.cells[0]}
                </th>
                {row.cells.slice(1).map((cell, index) => (
                  <td key={headings[index + 1]} className="min-w-0 text-stone-700 [overflow-wrap:anywhere] xl:px-2 xl:py-3">
                    <span className="mb-0.5 block text-[10px] text-stone-500 xl:hidden">{headings[index + 1]}</span>{cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      ) : <p className="border-t border-stone-100 p-4 text-sm text-stone-600">{empty}</p>}
    </section>
  );
}

export function DashboardStockAlerts({ alerts, total }: { alerts: DashboardOverview['stockAlerts']; total: number }) {
  return <DashboardTable title="Cảnh báo tồn kho" note={dashboardCount.format(total) + ' phiên bản cần chú ý'}
    headings={['Sản phẩm / SKU', 'Tồn kho', 'Đang giữ', 'Khả dụng', 'Tình trạng']}
    empty="Không có phiên bản chạm ngưỡng tồn kho."
    rows={alerts.map(row => ({ id: row.variantId, cells: [
      <span key="product">{row.productName}<span className="block text-[11px] font-normal text-stone-600">{row.sku}</span></span>,
      dashboardCount.format(row.stockQuantity), dashboardCount.format(row.reservedQuantity),
      dashboardCount.format(row.availableQuantity), <InventoryStatusBadge key="status" status={row.status} />,
    ] }))} />;
}

export function DashboardRecentOrders({ orders }: { orders: DashboardOverview['recentOrders'] }) {
  return <DashboardTable title="Đơn hàng gần đây" note="5 đơn mới nhất"
    headings={['Mã đơn', 'Khách hàng', 'Ngày đặt', 'Thanh toán', 'Trạng thái']}
    empty="Chưa có đơn hàng."
    rows={orders.map(order => ({ id: order.orderId, cells: [
      <Link key="order" href={'/admin/orders/' + encodeURIComponent(order.orderId)}
        className="font-semibold hover:text-[#8a6a2d] hover:underline">{order.orderCode}</Link>,
      order.customerName || '—', dashboardDate(order.createdAt), paymentLabels[order.paymentMethod] ?? order.paymentMethod,
      <OrderStatusBadge key="status" status={order.status} />,
    ] }))} />;
}

export function DashboardLatestProducts({ products }: { products: DashboardOverview['latestProducts'] }) {
  return <DashboardTable title="Sản phẩm mới nhất" note="5 sản phẩm mới nhất"
    headings={['Sản phẩm', 'Thương hiệu', 'Ngày tạo', 'Trạng thái']}
    empty="Chưa có sản phẩm."
    rows={products.map(product => {
      const status = productStatuses[product.status];
      return { id: product.productId, cells: [
        <DashboardProductCell key="product" name={product.productName} slug={product.productSlug} imageUrl={product.imageUrl} />,
        product.brandName, dashboardDate(product.createdAt),
        <span key="status" className={'inline-block rounded-md px-2 py-1 text-[11px] font-semibold ' + (status?.style ?? 'bg-stone-100')}>
          {status?.label ?? product.status}
        </span>,
      ] };
    })} />;
}
