// ===== DỮ LIỆU MẪU — DASHBOARD BÁN HÀNG TRỰC TUYẾN =====
// Số liệu doanh thu / đơn hàng / chat bên dưới là dữ liệu giả lập.
// Khi có backend: thay bằng API (vd. GET /api/admin/online-dashboard?range=month).
// Tồn kho và giá sản phẩm lấy thật từ data/products.json.
import { allProducts } from './products';
import { getItem } from './catalog';
import { availableQty } from './format';

/* ---------- Khoảng thời gian ---------- */
export type RangeId = 'today' | 'week' | 'month' | 'quarter';
export const RANGES: { id: RangeId; label: string }[] = [
    { id: 'today', label: 'Hôm nay' },
    { id: 'week', label: 'Tuần này' },
    { id: 'month', label: 'Tháng này' },
    { id: 'quarter', label: 'Quý này' },
];
const FACTOR: Record<RangeId, number> = { today: 0.04, week: 0.23, month: 1, quarter: 2.9 };

export function getKpis(range: RangeId) {
    const f = FACTOR[range];
    const revenue = Math.round((18_450_000_000 * f) / 10_000_000) * 10_000_000;
    const orders = Math.max(1, Math.round(48 * f));
    const done = Math.round(orders * 0.83);
    const open = Math.round(orders * 0.125);
    const cancelled = Math.max(0, orders - done - open);
    const visits = Math.max(orders, Math.round(1263 * f));
    return {
        revenue, revenueDelta: 14.2,
        orders, done, open, cancelled,
        aov: Math.round(revenue / orders), aovDelta: 4.8,
        visits, conversion: (orders / visits) * 100, conversionDelta: 0.4,
        spark: [12.1, 13.4, 12.8, 14.9, 15.2, 16.15, 18.45],
    };
}
export type Kpis = ReturnType<typeof getKpis>;

/* ---------- Doanh thu online 10 tháng (tỷ VND) ---------- */
export const MONTHLY = [
    { m: 'T1', v: 5.8 }, { m: 'T2', v: 6.4 }, { m: 'T3', v: 8.1 }, { m: 'T4', v: 9.0 }, { m: 'T5', v: 10.2 },
    { m: 'T6', v: 8.7 }, { m: 'T7', v: 12.3 }, { m: 'T8', v: 13.5 }, { m: 'T9', v: 16.15 }, { m: 'T10', v: 18.45 },
];

/* ---------- Doanh thu theo dòng đồng hồ ---------- */
export const COLLECTION_SHARE = [
    { name: 'Đồng hồ Lộ Cơ Skeleton', pct: 45, color: '#0f1f3d' },
    { name: 'Đồng hồ Lặn Nautique Diver', pct: 30, color: '#9a7b3c' },
    { name: 'Đồng hồ Cổ điển Moonphase', pct: 18, color: '#9ca3af' },
    { name: 'Phụ kiện & Dây da', pct: 7, color: '#e6d3a3' },
];

/* ---------- Đơn hàng online ---------- */
export type OrderStatus = 'pending' | 'packing' | 'shipping' | 'done' | 'cancelled';
export type PayMethod = 'cod' | 'vnpay' | 'momo' | 'bank';
export type Order = {
    id: string;
    customer: { name: string; phone: string; email: string };
    items: { id: string; qty: number }[];
    method: PayMethod; paid: boolean; status: OrderStatus; time: string;
};

export const STATUS: Record<OrderStatus, { label: string; cls: string }> = {
    pending: { label: 'Chờ duyệt', cls: 'bg-amber-100 text-amber-800' },
    packing: { label: 'Đang đóng gói', cls: 'bg-indigo-100 text-indigo-800' },
    shipping: { label: 'Đang giao hàng', cls: 'bg-sky-100 text-sky-800' },
    done: { label: 'Hoàn tất', cls: 'bg-emerald-100 text-emerald-800' },
    cancelled: { label: 'Đã hủy', cls: 'bg-stone-200 text-stone-600' },
};
export const PAY_LABEL: Record<PayMethod, string> = {
    cod: 'Thanh toán khi nhận (COD)', vnpay: 'Cổng VNPAY', momo: 'Ví MoMo', bank: 'Chuyển khoản ngân hàng',
};

const P = (n: number) => `0b6f1c1e-000${n}-4a10-9a01-00000000000${n}`; // id trong products.json
export const ORDERS: Order[] = [
    { id: 'HG-2025-8692', customer: { name: 'Nguyễn Văn Hoàng', phone: '0988 123 456', email: 'hoang.nv@example.com' }, items: [{ id: P(1), qty: 1 }, { id: P(3), qty: 1 }, { id: 'acc-cloth', qty: 1 }], method: 'cod', paid: false, status: 'pending', time: 'Hôm nay, 11:24' },
    { id: 'HG-2025-7741', customer: { name: 'Trần Đình Khoa', phone: '0912 345 678', email: 'khoa.td@example.com' }, items: [{ id: P(3), qty: 1 }], method: 'vnpay', paid: true, status: 'packing', time: 'Hôm nay, 09:45' },
    { id: 'HG-2025-9932', customer: { name: 'Vũ Minh Triết', phone: '0933 456 789', email: 'triet.vm@example.com' }, items: [{ id: P(2), qty: 1 }], method: 'bank', paid: true, status: 'shipping', time: 'Hôm qua, 17:15' },
    { id: 'HG-2025-5510', customer: { name: 'Lê Hoàng Yến', phone: '0977 111 222', email: 'yen.lh@example.com' }, items: [{ id: 'acc-strap', qty: 1 }, { id: 'acc-winder', qty: 1 }], method: 'momo', paid: true, status: 'done', time: 'Hôm qua, 10:00' },
    { id: 'HG-2025-5498', customer: { name: 'Phạm Quốc Anh', phone: '0905 222 333', email: 'anh.pq@example.com' }, items: [{ id: P(1), qty: 1 }], method: 'vnpay', paid: false, status: 'pending', time: '2 ngày trước' },
    { id: 'HG-2025-5471', customer: { name: 'Đỗ Thu Hà', phone: '0966 333 444', email: 'ha.dt@example.com' }, items: [{ id: P(2), qty: 1 }, { id: 'acc-strap', qty: 1 }], method: 'bank', paid: true, status: 'packing', time: '2 ngày trước' },
    { id: 'HG-2025-5420', customer: { name: 'Bùi Gia Bảo', phone: '0944 444 555', email: 'bao.bg@example.com' }, items: [{ id: P(3), qty: 2 }], method: 'cod', paid: false, status: 'shipping', time: '3 ngày trước' },
    { id: 'HG-2025-5388', customer: { name: 'Ngô Khánh Linh', phone: '0922 555 666', email: 'linh.nk@example.com' }, items: [{ id: P(4), qty: 1 }], method: 'momo', paid: true, status: 'cancelled', time: '3 ngày trước' },
    { id: 'HG-2025-5352', customer: { name: 'Hoàng Minh Đức', phone: '0955 666 777', email: 'duc.hm@example.com' }, items: [{ id: 'acc-winder', qty: 1 }], method: 'vnpay', paid: true, status: 'done', time: '4 ngày trước' },
    { id: 'HG-2025-5311', customer: { name: 'Đặng Thị Mai', phone: '0911 777 888', email: 'mai.dt@example.com' }, items: [{ id: P(1), qty: 1 }], method: 'bank', paid: false, status: 'pending', time: '4 ngày trước' },
    { id: 'HG-2025-5290', customer: { name: 'Vương Tuấn Kiệt', phone: '0988 888 999', email: 'kiet.vt@example.com' }, items: [{ id: P(3), qty: 1 }, { id: 'acc-cloth', qty: 2 }], method: 'cod', paid: false, status: 'shipping', time: '5 ngày trước' },
    { id: 'HG-2025-5244', customer: { name: 'Lý Thanh Tùng', phone: '0903 999 000', email: 'tung.lt@example.com' }, items: [{ id: P(2), qty: 1 }], method: 'vnpay', paid: true, status: 'done', time: '6 ngày trước' },
];

export const orderTotal = (o: Order) => o.items.reduce((n, l) => n + (getItem(l.id)?.price ?? 0) * l.qty, 0);
export const itemLabel = (id: string) => {
    const it = getItem(id);
    return !it ? id : it.kind === 'watch' ? it.p.name : it.a.name;
};
export const initials = (name: string) => name.split(' ').slice(-2).map((w) => w[0]).join('').toUpperCase();

/* ---------- Tồn kho web (từ products.json) ---------- */
export const LOW_STOCK = 5;
export const lowStock = () =>
    allProducts.map((p) => ({ p, avail: availableQty(p) })).filter((x) => x.avail <= LOW_STOCK).sort((a, b) => a.avail - b.avail);

/* ---------- Chăm sóc khách hàng online ---------- */
export const SUPPORT = {
    chatsToday: 128, avgResponseMin: 1.5, satisfaction: 91.2,
    agent: { ini: 'NV', name: 'Tư Vấn Viên Trực Tuyến', role: 'Hỗ trợ chọn mẫu, cấu hình và theo dõi đơn hàng', chats: 54, rating: 4.8 },
    bot: { handled: 74, note: 'Giải đáp tự động về giá, tồn kho, bảo hành và vận chuyển.' },
    channels: 'Live Chat Web · Zalo OA · Hotline 1900-xxxx', // TODO: cập nhật kênh thật
};

export const tyVND = (v: number) => `${(v / 1e9).toLocaleString('vi-VN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} Tỷ`;