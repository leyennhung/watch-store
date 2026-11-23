/**
 * File : components/admin/customers/CustomerOrders.tsx
 * Dùng tại: /admin/customers/[id] (khối "Lịch sử đơn hàng")
 * Mô tả: Bảng các đơn của khách (mới nhất trước). Bấm mã đơn để mở /admin/orders/{id}.
 *
 * Thành phần:
 *  - CustomerOrders({ orders }) : mã đơn, thời gian, tóm tắt sản phẩm, tổng tiền, thanh toán, trạng thái.
 */
import Link from 'next/link';
import { formatVND } from '@/lib/format';
import { STATUS_INFO, fmtDateTime, payShort, type Order } from '@/lib/admin-orders';

export default function CustomerOrders({ orders }: { orders: Order[] }) {
  return (
    <section className="rounded-xl border border-stone-200 bg-white p-5">
      <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#9a7b3c]">Lịch sử mua hàng</p>
      <h2 className="mt-1 font-display text-xl text-[#0f1f3d]">Đơn Hàng Của Khách ({orders.length})</h2>
      {orders.length === 0 ? (
        <p className="mt-4 rounded-lg border border-dashed border-stone-300 p-8 text-center text-xs text-stone-500">Khách chưa có đơn hàng nào.</p>
      ) : (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-xs">
            <thead>
              <tr className="border-b border-stone-200 text-[10px] uppercase tracking-wider text-stone-500">
                {['Mã đơn', 'Sản phẩm', 'Tổng tiền', 'Thanh toán', 'Trạng thái'].map((h) => <th key={h} className="px-2 py-2.5 font-semibold">{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id} className="border-b border-stone-100 align-top">
                  <td className="px-2 py-3"><Link href={`/admin/orders/${o.id}`} className="font-semibold text-[#0f1f3d] hover:text-[#9a7b3c]">#{o.id} ↗</Link><span className="block text-[10px] text-stone-400">{fmtDateTime(o.created_at)}</span></td>
                  <td className="px-2 py-3"><b className="block text-stone-800">{o.items[0].name}{o.items[0].qty > 1 ? ` ×${o.items[0].qty}` : ''}</b>{o.items.length > 1 && <span className="text-[10px] text-stone-500">+ {o.items.length - 1} sản phẩm khác</span>}</td>
                  <td className="whitespace-nowrap px-2 py-3 font-semibold text-[#0f1f3d]">{formatVND(o.totals.total)}</td>
                  <td className="px-2 py-3"><span className="block text-stone-700">{payShort(o.payment.method)}</span><span className={`text-[10px] ${o.payment.status === 'PAID' ? 'text-emerald-700' : 'text-amber-700'}`}>{o.payment.status === 'PAID' ? 'Đã thanh toán' : 'Chưa thanh toán'}</span></td>
                  <td className="px-2 py-3"><span className={`inline-block rounded px-2 py-1 text-[10px] font-semibold uppercase ${STATUS_INFO[o.status].cls}`}>{STATUS_INFO[o.status].label}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}