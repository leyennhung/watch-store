// Lớp lưu trữ kho — HIỆN ghi vào data/inventory.json + cập nhật tồn kho trong data/products.json.
// Chỉ phù hợp chạy local / demo. Khi chuyển sang MySQL: mỗi hàm dưới đây nên chạy trong MỘT transaction.
import { promises as fs } from 'fs';
import path from 'path';
import type { Product } from '@/types/watch';
import { mainImage } from './format';
import { listProducts, mutateProducts } from './product-repo';
import {
  DEFAULT_WH, WAREHOUSES, validateReceipt, validateSettings,
  type Inventory, type ItemInv, type ItemSettings, type ProductOption, type Receipt, type ReceiptInput, type StockRow,
} from './admin-inventory';

const FILE = path.join(process.cwd(), 'data', 'inventory.json');
const now = () => new Date().toISOString().slice(0, 19);

let chain: Promise<unknown> = Promise.resolve();
function locked<T>(fn: () => Promise<T>): Promise<T> {
  const run = chain.then(fn, fn);
  chain = run.catch(() => undefined);
  return run;
}

const defaultItem = (p: Product): ItemInv => ({ min_stock: 5, cost_price: Math.round((Number(p.original_price) * 0.7) / 1000) * 1000, stock: {}, locations: {} });

function transitMap(receipts: Receipt[]) {
  const m = new Map<string, number>();
  for (const r of receipts) if (r.type === 'TRANSFER' && r.status === 'IN_TRANSIT') for (const l of r.lines) m.set(l.product_id, (m.get(l.product_id) ?? 0) + l.qty);
  return m;
}

/** Tồn kho sản phẩm (products.json) là nguồn chuẩn: nếu lệch với tổng các kho + hàng đang chuyển thì tự cân lại (dồn vào/trừ từ Kho HN trước). */
function reconcile(inv: Inventory, products: Product[]) {
  const transit = transitMap(inv.receipts);
  for (const p of products) {
    if (!inv.items[p.id]) inv.items[p.id] = defaultItem(p);
    const it = inv.items[p.id];
    const sum = Object.values(it.stock).reduce((a, b) => a + b, 0) + (transit.get(p.id) ?? 0);
    let diff = p.stock_quantity - sum;
    if (diff > 0) it.stock[DEFAULT_WH] = (it.stock[DEFAULT_WH] ?? 0) + diff;
    else if (diff < 0) {
      for (const w of [DEFAULT_WH, ...WAREHOUSES.map((x) => x.id)]) {
        if (diff === 0) break;
        const have = it.stock[w] ?? 0;
        const take = Math.min(have, -diff);
        it.stock[w] = have - take;
        diff += take;
      }
    }
  }
  for (const id of Object.keys(inv.items)) if (!products.some((p) => p.id === id)) delete inv.items[id];
}

export async function loadInventory(): Promise<{ inv: Inventory; products: Product[] }> {
  const products = await listProducts();
  let inv: Inventory;
  try { inv = JSON.parse(await fs.readFile(FILE, 'utf8')) as Inventory; }
  catch { inv = { items: {}, receipts: [], seq: { IN: 0, OUT: 0, TRANSFER: 0 } }; }
  reconcile(inv, products);
  return { inv, products };
}
const save = (inv: Inventory) => fs.writeFile(FILE, JSON.stringify(inv, null, 2) + '\n', 'utf8');

/* ---------- Dữ liệu cho giao diện ---------- */
export function buildRows(products: Product[], inv: Inventory): StockRow[] {
  const transit = transitMap(inv.receipts);
  return products.map((p) => {
    const it = inv.items[p.id];
    const byWh: StockRow['byWh'] = {};
    for (const w of WAREHOUSES) {
      const qty = it.stock[w.id] ?? 0, loc = it.locations[w.id] ?? '';
      if (qty > 0 || loc) byWh[w.id] = { qty, loc };
    }
    return {
      id: p.id, name: p.name, sku: p.sku, image: mainImage(p), collection: p.collection?.name ?? '—', movement: p.movement?.name ?? '—',
      price: Number(p.sale_price ?? p.original_price), cost: it.cost_price,
      total: p.stock_quantity, reserved: p.reserved_quantity, available: p.stock_quantity - p.reserved_quantity, min: it.min_stock,
      transit: transit.get(p.id) ?? 0, byWh,
      colors: (p.colors ?? []).map((c) => ({ id: c.id, name: c.name, hex: c.hex, stock: c.stock_quantity })),
    };
  });
}
export function buildOptions(products: Product[], inv: Inventory): ProductOption[] {
  return products.map((p) => ({
    id: p.id, name: p.name, sku: p.sku, cost: inv.items[p.id].cost_price,
    colors: (p.colors ?? []).map((c) => ({ id: c.id, name: c.name, hex: c.hex })),
    stock: { ...inv.items[p.id].stock },
    colorStock: Object.fromEntries((p.colors ?? []).map((c) => [c.id, c.stock_quantity])),
  }));
}

/* ---------- Thao tác ---------- */
type Result<T = Receipt> = { ok: true; data: T } | { ok: false; message: string; status: number; errors?: Record<string, string> };
const fail = (message: string, status = 400, errors?: Record<string, string>): Result<never> => ({ ok: false, message, status, errors });

export const createReceipt = (input: ReceiptInput) => locked(async (): Promise<Result> => {
  const { inv, products } = await loadInventory();
  const errors = validateReceipt(input, buildOptions(products, inv));
  if (Object.keys(errors).length) return fail('Dữ liệu phiếu chưa hợp lệ.', 422, errors);
  const prefix = { IN: 'PNK', OUT: 'PXK', TRANSFER: 'PCK' }[input.type];
  inv.seq[input.type] = (inv.seq[input.type] ?? 0) + 1;
  const r: Receipt = {
    id: `${prefix}-${new Date().getFullYear()}-${String(inv.seq[input.type]).padStart(4, '0')}`,
    type: input.type, status: 'PENDING', warehouse_id: input.warehouse_id,
    to_warehouse_id: input.type === 'TRANSFER' ? input.to_warehouse_id : undefined,
    partner: input.partner.trim(), reason: input.type === 'OUT' ? input.reason : undefined,
    reference: input.reference.trim(), note: input.note.trim(), lines: input.lines,
    created_at: now(), created_by: 'Quản trị viên', // TODO: lấy từ phiên đăng nhập
  };
  inv.receipts.push(r);
  await save(inv);
  return { ok: true, data: r };
});

function autoStatus(p: Product) {
  const avail = p.stock_quantity - p.reserved_quantity;
  if (avail <= 0 && p.status === 'ACTIVE') p.status = 'OUT_OF_STOCK';
  else if (avail > 0 && p.status === 'OUT_OF_STOCK') p.status = 'ACTIVE';
}

/** Chuyển phiếu sang bước tiếp theo và áp dụng thay đổi tồn kho. */
export const advanceReceipt = (id: string) => locked(async (): Promise<Result> => {
  const { inv, products } = await loadInventory();
  const r = inv.receipts.find((x) => x.id === id);
  if (!r) return fail('Không tìm thấy phiếu.', 404);
  if (r.status !== 'PENDING' && r.status !== 'IN_TRANSIT') return fail('Phiếu đã hoàn tất hoặc đã hủy.', 409);

  const wh = (pid: string) => inv.items[pid].stock;
  const deductsStock = r.type === 'OUT' || (r.type === 'TRANSFER' && r.status === 'PENDING');
  if (deductsStock) {
    // kiểm tra lại tồn kho tại thời điểm xác nhận
    const errors = validateReceipt({ type: r.type, warehouse_id: r.warehouse_id, to_warehouse_id: r.to_warehouse_id, partner: r.partner || 'x', reason: r.reason, reference: r.reference, note: r.note, lines: r.lines }, buildOptions(products, inv));
    if (Object.keys(errors).length) return fail(errors.lines ?? 'Không đủ tồn kho để xác nhận phiếu.', 409, errors);
  }

  const touched = new Map<string, { delta: number; release: number; colors: Record<string, number> }>();
  const add = (pid: string, delta: number, release = 0, colorId?: string) => {
    const t = touched.get(pid) ?? { delta: 0, release: 0, colors: {} };
    t.delta += delta; t.release += release;
    if (colorId) t.colors[colorId] = (t.colors[colorId] ?? 0) + delta;
    touched.set(pid, t);
  };

  for (const l of r.lines) {
    const it = inv.items[l.product_id];
    if (!it) continue;
    if (r.type === 'IN') {
      const p = products.find((x) => x.id === l.product_id)!;
      const unit = Number(l.unit_cost ?? it.cost_price);
      const before = p.stock_quantity;
      it.cost_price = before + l.qty > 0 ? Math.round((before * it.cost_price + l.qty * unit) / (before + l.qty)) : unit; // giá vốn bình quân
      wh(l.product_id)[r.warehouse_id] = (wh(l.product_id)[r.warehouse_id] ?? 0) + l.qty;
      add(l.product_id, l.qty, 0, l.color_id);
    } else if (r.type === 'OUT') {
      wh(l.product_id)[r.warehouse_id] = (wh(l.product_id)[r.warehouse_id] ?? 0) - l.qty;
      add(l.product_id, -l.qty, r.reason === 'SALE' ? l.qty : 0, l.color_id);
    } else if (r.status === 'PENDING') {
      wh(l.product_id)[r.warehouse_id] = (wh(l.product_id)[r.warehouse_id] ?? 0) - l.qty; // xuất kho nguồn, hàng đang chuyển
    } else {
      wh(l.product_id)[r.to_warehouse_id!] = (wh(l.product_id)[r.to_warehouse_id!] ?? 0) + l.qty; // nhận tại kho đích
    }
  }

  if (touched.size) {
    await mutateProducts((list) => {
      for (const [pid, t] of touched) {
        const p = list.find((x) => x.id === pid);
        if (!p) continue;
        p.stock_quantity = Math.max(0, p.stock_quantity + t.delta);
        p.reserved_quantity = Math.max(0, p.reserved_quantity - t.release);
        for (const [cid, d] of Object.entries(t.colors)) {
          const c = p.colors?.find((x) => x.id === cid);
          if (c) c.stock_quantity = Math.max(0, c.stock_quantity + d);
        }
        p.updated_at = now();
        autoStatus(p);
      }
    });
  }

  if (r.type === 'TRANSFER' && r.status === 'PENDING') r.status = 'IN_TRANSIT';
  else { r.status = 'COMPLETED'; r.completed_at = now(); }
  await save(inv);
  return { ok: true, data: r };
});

export const cancelReceipt = (id: string) => locked(async (): Promise<Result> => {
  const { inv } = await loadInventory();
  const r = inv.receipts.find((x) => x.id === id);
  if (!r) return fail('Không tìm thấy phiếu.', 404);
  if (r.status !== 'PENDING') return fail('Chỉ hủy được phiếu đang chờ xử lý.', 409);
  r.status = 'CANCELLED';
  await save(inv);
  return { ok: true, data: r };
});

export const updateItemSettings = (productId: string, s: ItemSettings) => locked(async (): Promise<Result<ItemInv>> => {
  const errors = validateSettings(s);
  if (Object.keys(errors).length) return fail('Dữ liệu chưa hợp lệ.', 422, errors);
  const { inv } = await loadInventory();
  const it = inv.items[productId];
  if (!it) return fail('Không tìm thấy sản phẩm.', 404);
  it.min_stock = s.min_stock;
  it.cost_price = s.cost_price;
  it.locations = Object.fromEntries(Object.entries(s.locations).filter(([, v]) => v.trim()).map(([k, v]) => [k, v.trim()]));
  await save(inv);
  return { ok: true, data: it };
});