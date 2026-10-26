// Kiểu dữ liệu + quy tắc kiểm tra dùng chung cho giao diện (client) và API (server).

export const WAREHOUSES = [
    { id: 'hn', name: 'Kho HN', full: 'Kho Hà Nội' },
    { id: 'hcm', name: 'Kho HCM', full: 'Kho TP.HCM' },
    { id: 'ge', name: 'Kho Genève', full: 'Kho Genève (Thụy Sĩ)' },
] as const;
export const DEFAULT_WH = 'hn';
export const whName = (id: string) => WAREHOUSES.find((w) => w.id === id)?.name ?? id;

export type ReceiptType = 'IN' | 'OUT' | 'TRANSFER';
export type ReceiptStatus = 'PENDING' | 'IN_TRANSIT' | 'COMPLETED' | 'CANCELLED';
export type OutReason = 'SALE' | 'RETURN' | 'ADJUST';

export type ReceiptLine = { product_id: string; color_id?: string; qty: number; unit_cost?: number };
export type Receipt = {
    id: string; type: ReceiptType; status: ReceiptStatus;
    warehouse_id: string; to_warehouse_id?: string; // OUT/IN: kho thực hiện; TRANSFER: kho nguồn → kho đích
    partner: string; reason?: OutReason; reference: string; note: string;
    lines: ReceiptLine[]; created_at: string; created_by: string; completed_at?: string;
};
export type ReceiptInput = Pick<Receipt, 'type' | 'warehouse_id' | 'to_warehouse_id' | 'partner' | 'reason' | 'reference' | 'note' | 'lines'>;

export type ItemInv = { min_stock: number; cost_price: number; stock: Record<string, number>; locations: Record<string, string> };
export type Inventory = { items: Record<string, ItemInv>; receipts: Receipt[]; seq: Record<ReceiptType, number> };

export type StockRow = {
    id: string; name: string; sku: string; image: string; collection: string; movement: string;
    price: number; cost: number; total: number; reserved: number; available: number; min: number; transit: number;
    byWh: Record<string, { qty: number; loc: string }>;
    colors: { id: string; name: string; hex: string; stock: number }[];
};
export type ProductOption = {
    id: string; name: string; sku: string; cost: number;
    colors: { id: string; name: string; hex: string }[];
    stock: Record<string, number>;      // tồn theo kho
    colorStock: Record<string, number>; // tồn theo màu
};

export type StockLevel = 'ok' | 'low' | 'out';
export const levelOf = (r: { available: number; min: number }): StockLevel => (r.available <= 0 ? 'out' : r.available <= r.min ? 'low' : 'ok');

export const TYPE_LABEL: Record<ReceiptType, string> = { IN: 'Phiếu nhập kho', OUT: 'Phiếu xuất kho', TRANSFER: 'Điều chuyển kho' };
export const REASON_LABEL: Record<OutReason, string> = { SALE: 'Giao đơn hàng', RETURN: 'Trả nhà cung cấp', ADJUST: 'Hao hụt / kiểm kê' };

const STATUS_TEXT: Record<ReceiptType, Partial<Record<ReceiptStatus, string>>> = {
    IN: { PENDING: 'Chờ nhập kho', COMPLETED: 'Đã nhập kho' },
    OUT: { PENDING: 'Chờ xuất hàng', COMPLETED: 'Đã xuất kho' },
    TRANSFER: { PENDING: 'Chờ xuất kho nguồn', IN_TRANSIT: 'Đang vận chuyển', COMPLETED: 'Đã nhận kho' },
};
const STATUS_CLS: Record<ReceiptStatus, string> = {
    PENDING: 'bg-amber-100 text-amber-800', IN_TRANSIT: 'bg-sky-100 text-sky-800',
    COMPLETED: 'bg-emerald-100 text-emerald-800', CANCELLED: 'bg-stone-200 text-stone-600',
};
export const statusInfo = (r: Pick<Receipt, 'type' | 'status'>) => ({
    label: r.status === 'CANCELLED' ? 'Đã hủy' : STATUS_TEXT[r.type][r.status] ?? r.status,
    cls: STATUS_CLS[r.status],
});
export const nextActionLabel = (r: Pick<Receipt, 'type' | 'status'>): string | null => {
    if (r.status === 'PENDING') return r.type === 'IN' ? 'Xác nhận nhập kho' : r.type === 'OUT' ? 'Xác nhận xuất kho' : 'Xuất kho nguồn';
    if (r.status === 'IN_TRANSIT') return 'Xác nhận nhận kho';
    return null;
};
export const canCancel = (r: Pick<Receipt, 'status'>) => r.status === 'PENDING';

// Định dạng ngày cố định (tránh lệch múi giờ giữa server và client).
export const fmtDate = (iso: string) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}/${iso.slice(0, 4)}`;
export const fmtTime = (iso: string) => iso.slice(11, 16);

export type Errors = Record<string, string>;
type Lite = { id: string; name: string; colors: { id: string }[]; stock: Record<string, number>; colorStock: Record<string, number> };

/** Dùng cho cả lúc lập phiếu và lúc xác nhận (kiểm tra tồn kho tại kho nguồn). */
export function validateReceipt(i: ReceiptInput, products: Lite[]): Errors {
    const e: Errors = {};
    if (!WAREHOUSES.some((w) => w.id === i.warehouse_id)) e.warehouse_id = 'Chọn kho.';
    if (i.type === 'TRANSFER') {
        if (!WAREHOUSES.some((w) => w.id === i.to_warehouse_id)) e.to_warehouse_id = 'Chọn kho đích.';
        else if (i.to_warehouse_id === i.warehouse_id) e.to_warehouse_id = 'Kho đích phải khác kho nguồn.';
    } else if (!i.partner.trim()) e.partner = i.type === 'IN' ? 'Nhập nhà cung cấp / nguồn nhập.' : 'Nhập người nhận / khách hàng.';
    if (i.type === 'OUT' && !i.reason) e.reason = 'Chọn lý do xuất.';
    if (!i.lines.length) e.lines = 'Thêm ít nhất một sản phẩm.';

    const perProduct = new Map<string, number>();
    const perColor = new Map<string, number>();
    i.lines.forEach((l, idx) => {
        const p = products.find((x) => x.id === l.product_id);
        if (!p) { e[`line:${idx}`] = 'Chọn sản phẩm.'; return; }
        if (!Number.isInteger(l.qty) || l.qty <= 0) { e[`line:${idx}`] = 'Số lượng phải là số nguyên lớn hơn 0.'; return; }
        if (i.type !== 'TRANSFER' && p.colors.length && (!l.color_id || !p.colors.some((c) => c.id === l.color_id))) { e[`line:${idx}`] = 'Chọn màu sắc.'; return; }
        if (i.type === 'IN' && !(Number(l.unit_cost) >= 0)) { e[`line:${idx}`] = 'Giá nhập không hợp lệ.'; return; }
        perProduct.set(p.id, (perProduct.get(p.id) ?? 0) + l.qty);
        if (l.color_id && i.type !== 'TRANSFER') perColor.set(`${p.id}|${l.color_id}`, (perColor.get(`${p.id}|${l.color_id}`) ?? 0) + l.qty);
    });

    if (i.type !== 'IN' && !e.lines) {
        for (const [pid, q] of perProduct) {
            const p = products.find((x) => x.id === pid)!;
            const have = p.stock[i.warehouse_id] ?? 0;
            if (q > have) { e.lines = `“${p.name}” chỉ còn ${have} chiếc tại ${whName(i.warehouse_id)}.`; break; }
        }
        if (i.type === 'OUT' && !e.lines)
            for (const [key, q] of perColor) {
                const [pid, cid] = key.split('|');
                const have = products.find((x) => x.id === pid)!.colorStock[cid] ?? 0;
                if (q > have) { e.lines = `Màu đã chọn của “${products.find((x) => x.id === pid)!.name}” chỉ còn ${have} chiếc.`; break; }
            }
    }
    return e;
}

export type ItemSettings = { min_stock: number; cost_price: number; locations: Record<string, string> };
export function validateSettings(s: ItemSettings): Errors {
    const e: Errors = {};
    if (!Number.isInteger(s.min_stock) || s.min_stock < 0) e.min_stock = 'Ngưỡng cảnh báo phải là số nguyên ≥ 0.';
    if (!(s.cost_price >= 0)) e.cost_price = 'Giá nhập không hợp lệ.';
    return e;
}