'use client';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { formatVND } from '@/lib/format';
import { PAY_LABEL, STATUS, initials, itemLabel, orderTotal, type Order, type OrderStatus } from '@/lib/admin-data';

const PAGE = 4;
type Props = { orders: Order[]; total: number; onAdvance: (id: string) => void; onCancel: (id: string) => void };

export default function OrdersTable({ orders, total, onAdvance, onCancel }: Props) {
    const [filter, setFilter] = useState<OrderStatus | 'all'>('all');
    const [page, setPage] = useState(1);
    const [notice, setNotice] = useState('');

    const list = useMemo(() => orders.filter((o) => filter === 'all' || o.status === filter), [orders, filter]);
    const pages = Math.max(1, Math.ceil(list.length / PAGE));
    const cur = Math.min(page, pages);
    const rows = list.slice((cur - 1) * PAGE, cur * PAGE);

    const todo = (o: Order, what: string) => setNotice(`${what} đơn ${o.id} — cần nối với trang /admin/orders/[id] hoặc dịch vụ vận chuyển (chưa xây dựng).`);

    const primary = (o: Order) => {
        switch (o.status) {
            case 'pending': return { label: 'Duyệt đơn', dark: true, run: () => { onAdvance(o.id); setNotice(`Đã duyệt đơn ${o.id}, chuyển sang đóng gói.`); } };
            case 'packing': return { label: 'Giao vận chuyển', dark: true, run: () => { onAdvance(o.id); setNotice(`Đơn ${o.id} đã bàn giao cho đơn vị vận chuyển.`); } };
            case 'shipping': return { label: 'Theo dõi vận đơn', dark: false, run: () => todo(o, 'Theo dõi vận đơn') };
            case 'done': return { label: 'Xem hóa đơn VAT', dark: false, run: () => todo(o, 'Xem hóa đơn VAT') };
            default: return { label: 'Xem lý do hủy', dark: false, run: () => todo(o, 'Xem lý do hủy') };
        }
    };

    return (
        <section className="rounded-xl border border-stone-200 bg-white p-5">
            <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#9a7b3c]">Đơn hàng online</p>
                    <h2 className="mt-1 font-display text-2xl text-[#0f1f3d]">Đơn Hàng Mới Đặt Trực Tuyến</h2>
                </div>
                <div className="flex items-center gap-3 text-xs">
                    <select aria-label="Lọc theo trạng thái" value={filter} onChange={(e) => { setFilter(e.target.value as OrderStatus | 'all'); setPage(1); }}
                        className="rounded border border-stone-200 bg-[#f6f2e9] px-3 py-2 outline-none">
                        <option value="all">Sắp xếp theo trạng thái</option>
                        {(Object.keys(STATUS) as OrderStatus[]).map((s) => <option key={s} value={s}>{STATUS[s].label}</option>)}
                    </select>
                    <Link href="/admin/orders" className="rounded border border-stone-200 px-3 py-2 hover:bg-stone-50">Xem tất cả {total} đơn</Link>
                </div>
            </div>

            <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[900px] text-left text-xs">
                    <thead>
                        <tr className="border-b border-stone-200 text-[10px] uppercase tracking-wider text-stone-500">
                            {['Mã đơn', 'Khách hàng', 'Sản phẩm mua', 'Tổng giá', 'Thanh toán', 'Trạng thái đơn', 'Hành động'].map((h) => <th key={h} className="px-2 py-3 font-semibold">{h}</th>)}
                        </tr>
                    </thead>
                    <tbody>
                        {rows.map((o) => {
                            const a = primary(o);
                            const canCancel = o.status === 'pending' || o.status === 'packing';
                            return (
                                <tr key={o.id} className="border-b border-stone-100 align-top">
                                    <td className="px-2 py-4"><b className="block text-[#0f1f3d]">#{o.id}</b><span className="text-[10px] text-stone-400">{o.time}</span></td>
                                    <td className="px-2 py-4">
                                        <div className="flex items-center gap-2">
                                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#f1e6c8] text-[10px] font-semibold text-[#8a6a25]">{initials(o.customer.name)}</span>
                                            <span><b className="block text-[#0f1f3d]">{o.customer.name}</b><span className="block text-[10px] text-stone-500">SĐT {o.customer.phone}</span><span className="block text-[10px] text-stone-400">{o.customer.email}</span></span>
                                        </div>
                                    </td>
                                    <td className="px-2 py-4">
                                        <b className="block text-[#0f1f3d]">{itemLabel(o.items[0].id)}{o.items[0].qty > 1 ? ` ×${o.items[0].qty}` : ''}</b>
                                        {o.items.length > 1 && <span className="text-[10px] text-stone-500">+ {o.items.length - 1} sản phẩm khác</span>}
                                    </td>
                                    <td className="whitespace-nowrap px-2 py-4 font-semibold text-[#0f1f3d]">{formatVND(orderTotal(o))}</td>
                                    <td className="px-2 py-4"><span className="block text-stone-700">{PAY_LABEL[o.method]}</span><span className={`text-[10px] ${o.paid ? 'text-emerald-700' : 'text-amber-700'}`}>{o.paid ? 'Đã thanh toán' : o.method === 'cod' ? 'Thu khi giao' : 'Chờ thanh toán'}</span></td>
                                    <td className="px-2 py-4"><span className={`inline-block rounded px-2 py-1 text-[10px] font-semibold ${STATUS[o.status].cls}`}>{STATUS[o.status].label}</span></td>
                                    <td className="px-2 py-4">
                                        <div className="flex items-center gap-2">
                                            <button onClick={a.run} className={`rounded px-3 py-2 text-[10px] font-semibold uppercase tracking-wider ${a.dark ? 'bg-[#0f1f3d] text-white' : 'border border-stone-300 text-stone-700 hover:bg-stone-50'}`}>{a.label}</button>
                                            <details className="relative">
                                                <summary aria-label="Thao tác khác" className="flex h-8 w-8 cursor-pointer list-none items-center justify-center rounded border border-stone-200 hover:bg-stone-50">⋮</summary>
                                                <div className="absolute right-0 z-10 mt-1 w-40 rounded-lg border border-stone-200 bg-white p-1 text-[11px] shadow-lg">
                                                    <button onClick={(e) => { e.currentTarget.closest('details')?.removeAttribute('open'); todo(o, 'Xem chi tiết'); }} className="block w-full rounded px-3 py-2 text-left hover:bg-stone-50">Xem chi tiết</button>
                                                    {canCancel && (
                                                        <button onClick={(e) => { e.currentTarget.closest('details')?.removeAttribute('open'); if (confirm(`Hủy đơn ${o.id}?`)) { onCancel(o.id); setNotice(`Đã hủy đơn ${o.id}.`); } }} className="block w-full rounded px-3 py-2 text-left text-red-600 hover:bg-red-50">Hủy đơn</button>
                                                    )}
                                                </div>
                                            </details>
                                        </div>
                                    </td>
                                </tr>
                            );
                        })}
                        {rows.length === 0 && <tr><td colSpan={7} className="px-2 py-10 text-center text-stone-400">Không có đơn hàng phù hợp.</td></tr>}
                    </tbody>
                </table>
            </div>

            {notice && <p role="status" className="mt-3 rounded bg-[#f6f2e9] px-3 py-2 text-[11px] text-stone-600">{notice}</p>}

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-stone-500">
                <span>Hiển thị {rows.length} trong tổng số {list.length} đơn hàng trực tuyến</span>
                <div className="flex items-center gap-1">
                    <button disabled={cur === 1} onClick={() => setPage(cur - 1)} className="px-2 py-1 disabled:opacity-30" aria-label="Trang trước">‹</button>
                    {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
                        <button key={n} onClick={() => setPage(n)} aria-current={n === cur} className={`h-7 w-7 rounded ${n === cur ? 'bg-[#0f1f3d] text-white' : 'hover:bg-stone-100'}`}>{n}</button>
                    ))}
                    <button disabled={cur === pages} onClick={() => setPage(cur + 1)} className="px-2 py-1 disabled:opacity-30" aria-label="Trang sau">›</button>
                </div>
            </div>
        </section>
    );
}