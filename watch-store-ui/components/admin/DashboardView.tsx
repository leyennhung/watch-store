'use client';
import Link from 'next/link';
import { useState } from 'react';
import KpiCards from './KpiCards';
import RevenueChart from './RevenueChart';
import CollectionDonut from './CollectionDonut';
import OrdersTable from './OrdersTable';
import InventoryAlerts from './InventoryAlerts';
import SupportPanel from './SupportPanel';
import { ORDERS, PAY_LABEL, RANGES, STATUS, getKpis, itemLabel, orderTotal, type OrderStatus, type RangeId } from '@/lib/admin-data';

const NEXT: Partial<Record<OrderStatus, OrderStatus>> = { pending: 'packing', packing: 'shipping' };

export default function DashboardView() {
    const [range, setRange] = useState<RangeId>('month');
    const [orders, setOrders] = useState(ORDERS);
    const k = getKpis(range);
    const pending = orders.filter((o) => o.status === 'pending').length;

    const advance = (id: string) =>
        setOrders((os) => os.map((o) => (o.id === id && NEXT[o.status] ? { ...o, status: NEXT[o.status]! } : o)));
    const cancel = (id: string) => setOrders((os) => os.map((o) => (o.id === id ? { ...o, status: 'cancelled' as const } : o)));

    function exportCsv() {
        const rows = [['Ma don', 'Khach hang', 'SDT', 'San pham', 'Tong gia (VND)', 'Thanh toan', 'Trang thai'],
        ...orders.map((o) => [o.id, o.customer.name, o.customer.phone, o.items.map((i) => `${itemLabel(i.id)} x${i.qty}`).join(' | '), String(orderTotal(o)), PAY_LABEL[o.method], STATUS[o.status].label])];
        const csv = '\uFEFF' + rows.map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(',')).join('\n');
        const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' })), download: 'bao-cao-don-hang-online.csv' });
        a.click();
        URL.revokeObjectURL(a.href);
    }

    return (
        <div className="mx-auto max-w-7xl space-y-6">
            {/* Banner vận hành */}
            <div className="flex flex-wrap items-center gap-x-6 gap-y-1 rounded-lg border border-stone-200 bg-white px-4 py-2.5 text-[11px] text-stone-600">
                <b className="text-[10px] uppercase tracking-wider text-[#9a7b3c]">Bán hàng trực tuyến · Horloge E-commerce Store</b>
                <span><b className={pending ? 'text-amber-700' : 'text-emerald-700'}>{pending}</b> đơn đang chờ duyệt</span>
                <span>Tỷ lệ giao đúng hạn 98,2%</span>
                <span className="text-stone-400 sm:ml-auto">Cập nhật: 2 phút trước</span>
            </div>

            {/* Tiêu đề */}
            <section className="flex flex-wrap items-end justify-between gap-6">
                <div className="max-w-xl">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#9a7b3c]">Kênh bán hàng trực tuyến</p>
                    <h1 className="mt-2 font-display text-3xl leading-tight text-[#0f1f3d] md:text-4xl">Bảng Điều Khiển Bán Hàng Trực Tuyến</h1>
                    <p className="mt-2 text-sm text-stone-600">Theo dõi doanh thu bán hàng trực tuyến, nội dung đơn đặt hàng và lưu lượng gian hàng theo từng kỳ.</p>
                </div>
                <div className="flex flex-wrap gap-2 text-[11px] font-medium uppercase tracking-wider">
                    <button onClick={exportCsv} className="rounded border border-stone-300 bg-white px-4 py-2.5">Xuất báo cáo (CSV)</button>
                    <Link href="/admin/products" className="rounded bg-[#0f1f3d] px-4 py-2.5 text-white">+ Thêm sản phẩm</Link>
                </div>
            </section>

            <div className="flex flex-wrap items-center justify-between gap-3">
                <div role="tablist" aria-label="Khoảng thời gian" className="flex flex-wrap gap-1 rounded-lg border border-stone-200 bg-white p-1 text-xs">
                    {RANGES.map((r) => (
                        <button key={r.id} role="tab" aria-selected={range === r.id} onClick={() => setRange(r.id)}
                            className={`rounded px-3 py-1.5 ${range === r.id ? 'bg-[#0f1f3d] font-semibold text-white' : 'text-stone-600 hover:bg-stone-100'}`}>{r.label}</button>
                    ))}
                </div>
                <p className="text-[11px] text-stone-500">Kết nối webstore: <b className="text-emerald-700">Hoạt động ổn định</b></p>
            </div>

            <KpiCards k={k} />

            <div className="grid gap-6 xl:grid-cols-[1.7fr_1fr]">
                <RevenueChart />
                <CollectionDonut />
            </div>

            <OrdersTable orders={orders} total={k.orders} onAdvance={advance} onCancel={cancel} />

            <div className="grid gap-6 xl:grid-cols-2">
                <InventoryAlerts />
                <SupportPanel />
            </div>

            <footer className="flex flex-wrap justify-between gap-2 border-t border-stone-200 pt-4 text-[10px] text-stone-400">
                <span>HORLOGE GENÈVE · Hệ thống cửa hàng trực tuyến.</span>
                <span>Dữ liệu trên trang là số liệu mẫu — chưa kết nối cơ sở dữ liệu thật.</span>
            </footer>
        </div>
    );
}