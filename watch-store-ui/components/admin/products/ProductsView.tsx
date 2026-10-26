'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import type { Collection, Product } from '@/types/watch';
import { availableQty } from '@/lib/format';
import { norm } from '@/lib/search';
import { STATUS_OPTIONS } from '@/lib/admin-products';
import { apiBulk, apiDelete } from '@/lib/admin-api';
import ProductStats, { LOW } from './ProductStats';
import ProductsTable from './ProductsTable';

const PAGE = 10;
const price = (p: Product) => Number(p.sale_price ?? p.original_price);
const QUICK = [
    { id: 'skeleton', label: 'Đồng hồ lộ cơ', test: (p: Product) => /squelette|skeleton|lộ cơ/i.test(`${p.name} ${p.description}`) },
    { id: 'instock', label: 'Hàng sẵn có (>0)', test: (p: Product) => availableQty(p) > 0 },
    { id: 'low', label: 'Sắp hết hàng', test: (p: Product) => { const a = availableQty(p); return a > 0 && a <= LOW; } },
    { id: 'over1b', label: 'Giá trên 1 tỷ', test: (p: Product) => price(p) > 1_000_000_000 },
];
const PRICE_RANGES = [
    { id: 'all', label: 'Tất cả mức giá', test: () => true },
    { id: 'lt500', label: 'Dưới 500 triệu', test: (p: Product) => price(p) < 500_000_000 },
    { id: 'mid', label: '500 triệu – 1 tỷ', test: (p: Product) => price(p) >= 500_000_000 && price(p) <= 1_000_000_000 },
    { id: 'gt1b', label: 'Trên 1 tỷ', test: (p: Product) => price(p) > 1_000_000_000 },
];

export default function ProductsView({ products, collections, flash }: { products: Product[]; collections: Collection[]; flash: string }) {
    const router = useRouter();
    const [draft, setDraft] = useState('');
    const [q, setQ] = useState('');
    const [col, setCol] = useState('all');
    const [status, setStatus] = useState('all');
    const [pr, setPr] = useState('all');
    const [quick, setQuick] = useState<string[]>([]);
    const [page, setPage] = useState(1);
    const [selected, setSelected] = useState<Set<string>>(new Set());
    const [notice, setNotice] = useState(flash);
    const [toDelete, setToDelete] = useState<Product | null>(null);
    const [priceBox, setPriceBox] = useState(false);
    const [percent, setPercent] = useState('');
    const [busy, setBusy] = useState(false);

    useEffect(() => { if (flash) setNotice(flash); }, [flash]);

    const filtered = useMemo(() => {
        const tokens = norm(q).split(/\s+/).filter(Boolean);
        const range = PRICE_RANGES.find((r) => r.id === pr)!;
        return products.filter((p) => {
            const hay = norm(`${p.name} ${p.sku}`);
            if (tokens.length && !tokens.every((t) => hay.includes(t))) return false;
            if (col !== 'all' && p.collection_id !== col) return false;
            if (status === 'OUT_OF_STOCK' ? !(p.status === 'OUT_OF_STOCK' || availableQty(p) <= 0) : status !== 'all' && p.status !== status) return false;
            if (!range.test(p)) return false;
            return quick.every((id) => QUICK.find((x) => x.id === id)!.test(p));
        });
    }, [products, q, col, status, pr, quick]);

    const pages = Math.max(1, Math.ceil(filtered.length / PAGE));
    const cur = Math.min(page, pages);
    const rows = filtered.slice((cur - 1) * PAGE, cur * PAGE);

    const touch = <T,>(set: (v: T) => void) => (v: T) => { set(v); setPage(1); };
    const reset = () => { setDraft(''); setQ(''); setCol('all'); setStatus('all'); setPr('all'); setQuick([]); setPage(1); };
    const toggle = (id: string) => setSelected((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n; });
    const toggleAll = () => setSelected((s) => {
        const n = new Set(s);
        const all = rows.every((p) => n.has(p.id));
        rows.forEach((p) => (all ? n.delete(p.id) : n.add(p.id)));
        return n;
    });

    async function confirmDelete() {
        if (!toDelete) return;
        setBusy(true);
        const r = await apiDelete(toDelete.id);
        setBusy(false);
        if (r.ok) { setNotice(`Đã xóa "${toDelete.name}".`); setSelected((s) => { const n = new Set(s); n.delete(toDelete.id); return n; }); router.refresh(); }
        else setNotice(r.message);
        setToDelete(null);
    }

    async function bulk(action: 'hide' | 'price') {
        const ids = [...selected];
        if (!ids.length) return setNotice('Hãy chọn ít nhất một sản phẩm.');
        setBusy(true);
        const r = await apiBulk(ids, action, action === 'price' ? Number(percent) : undefined);
        setBusy(false);
        if (r.ok) { setNotice(action === 'hide' ? `Đã ẩn ${r.data.updated} sản phẩm.` : `Đã cập nhật giá ${r.data.updated} sản phẩm (${Number(percent) > 0 ? '+' : ''}${percent}%).`); setSelected(new Set()); setPriceBox(false); setPercent(''); router.refresh(); }
        else setNotice(r.message);
    }

    function exportCsv() {
        const data = [['SKU', 'Ten', 'Dong san pham', 'Gia niem yet', 'Gia khuyen mai', 'Ton kho kha dung', 'Mau sac', 'Trang thai'],
        ...filtered.map((p) => [p.sku, p.name, p.collection?.name ?? '', String(p.original_price), String(p.sale_price ?? ''), String(availableQty(p)), (p.colors ?? []).map((c) => c.name).join(' | '), p.status])];
        const csv = '\uFEFF' + data.map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(',')).join('\n');
        const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' })), download: 'san-pham.csv' });
        a.click();
        URL.revokeObjectURL(a.href);
    }

    const sel = 'rounded border border-stone-300 bg-white px-3 py-2.5 text-xs outline-none focus:border-[#9a7b3c]';
    console.log('ProductStats:', ProductStats);
    console.log('ProductsTable:', ProductsTable);
    console.log('Link:', Link);
    return (
        <div className="mx-auto max-w-7xl space-y-6">
            <div>
                <p className="text-[11px] text-stone-500">ADMIN / SẢN PHẨM &amp; KHO HÀNG / <b className="text-[#9a7b3c]">DANH SÁCH SẢN PHẨM</b></p>
                <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
                    <div>
                        <h1 className="font-display text-3xl text-[#0f1f3d] md:text-4xl">Quản Lý Sản Phẩm</h1>
                        <p className="mt-1 max-w-md text-sm text-stone-600">Quản lý thông tin, giá bán, hình ảnh và trạng thái hiển thị của các mẫu đồng hồ trên website.</p>
                    </div>
                    <div className="flex flex-wrap gap-2 text-[11px] font-semibold uppercase tracking-wider">
                        <button disabled title="Chưa hỗ trợ nhập file" className="rounded border border-stone-300 bg-white px-4 py-2.5 opacity-50">↥ Nhập từ file</button>
                        <button onClick={exportCsv} className="rounded border border-stone-300 bg-white px-4 py-2.5">↧ Xuất file (CSV)</button>
                        <Link href="/admin/products/new" className="rounded bg-[#e6b457] px-4 py-2.5 text-[#0f1f3d]">+ Thêm sản phẩm mới</Link>
                    </div>
                </div>
            </div>

            {notice && (
                <p role="status" className="flex items-center justify-between rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs text-emerald-800">
                    {notice}<button onClick={() => setNotice('')} aria-label="Đóng" className="ml-4 text-emerald-700">✕</button>
                </p>
            )}

            <ProductStats products={products} />

            {/* Bộ lọc */}
            <section className="rounded-xl border border-stone-200 bg-white p-4">
                <form onSubmit={(e) => { e.preventDefault(); setQ(draft); setPage(1); }} className="flex flex-wrap items-center gap-3">
                    <label className="flex min-w-[220px] flex-1 items-center gap-2 rounded border border-stone-300 px-3 py-2.5 text-xs">
                        <span className="text-stone-400">⌕</span>
                        <input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Tìm theo tên sản phẩm, mã SKU…" className="w-full outline-none" />
                    </label>
                    <select aria-label="Dòng sản phẩm" value={col} onChange={(e) => touch(setCol)(e.target.value)} className={sel}>
                        <option value="all">Tất cả dòng sản phẩm</option>
                        {collections.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                    <select aria-label="Trạng thái" value={status} onChange={(e) => touch(setStatus)(e.target.value)} className={sel}>
                        <option value="all">Tất cả trạng thái</option>
                        {STATUS_OPTIONS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
                    </select>
                    <select aria-label="Mức giá" value={pr} onChange={(e) => touch(setPr)(e.target.value)} className={sel}>
                        {PRICE_RANGES.map((r) => <option key={r.id} value={r.id}>{r.label}</option>)}
                    </select>
                    <button type="button" onClick={reset} aria-label="Đặt lại bộ lọc" className="rounded border border-stone-300 px-3 py-2.5 text-xs">↻</button>
                    <button className="rounded bg-black px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white">Lọc</button>
                </form>
                <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px]">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-stone-500">Lọc nhanh:</span>
                    {QUICK.map((x) => {
                        const on = quick.includes(x.id);
                        return <button key={x.id} aria-pressed={on} onClick={() => { setQuick((q) => (q.includes(x.id) ? q.filter((i) => i !== x.id) : [...q, x.id])); setPage(1); }}
                            className={`rounded px-3 py-1.5 ${on ? 'bg-[#0f1f3d] text-white' : 'bg-[#efe9dc] text-stone-700 hover:bg-[#e6dfce]'}`}>{x.label}</button>;
                    })}
                </div>
            </section>

            {/* Bảng */}
            <section className="overflow-hidden rounded-xl border border-stone-200 bg-white">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 px-4 py-3 text-xs">
                    <span className="text-stone-600">{selected.size > 0 ? <b>Đã chọn {selected.size} sản phẩm</b> : <>Chọn tất cả sản phẩm trên trang này ({rows.length} mẫu)</>}</span>
                    <div className="flex flex-wrap items-center gap-2">
                        {priceBox && (
                            <span className="flex items-center gap-2 rounded border border-stone-300 px-2 py-1">
                                <input value={percent} onChange={(e) => setPercent(e.target.value)} inputMode="decimal" placeholder="±% (vd: -5)" aria-label="Phần trăm thay đổi giá" className="w-24 outline-none" />
                                <button disabled={busy || !percent} onClick={() => bulk('price')} className="rounded bg-[#0f1f3d] px-2.5 py-1 text-white disabled:opacity-40">Áp dụng</button>
                            </span>
                        )}
                        <button disabled={busy || selected.size === 0} onClick={() => bulk('hide')} className="rounded border border-stone-300 px-3 py-2 disabled:opacity-40">Ẩn hàng loạt</button>
                        <button disabled={selected.size === 0} onClick={() => setPriceBox((v) => !v)} className="rounded border border-stone-300 px-3 py-2 disabled:opacity-40">Cập nhật giá</button>
                    </div>
                </div>

                <ProductsTable rows={rows} start={(cur - 1) * PAGE} selected={selected} onToggle={toggle} onToggleAll={toggleAll} onDelete={setToDelete} />

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-stone-200 bg-[#f6f2e9] px-4 py-3 text-xs text-stone-600">
                    <span>Hiển thị {filtered.length ? (cur - 1) * PAGE + 1 : 0} – {(cur - 1) * PAGE + rows.length} trên tổng số {filtered.length} sản phẩm</span>
                    <div className="flex items-center gap-1">
                        <button disabled={cur === 1} onClick={() => setPage(cur - 1)} className="px-2 py-1 disabled:opacity-30" aria-label="Trang trước">‹</button>
                        {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
                            <button key={n} onClick={() => setPage(n)} aria-current={n === cur} className={`h-7 w-7 rounded ${n === cur ? 'bg-[#0f1f3d] text-white' : 'hover:bg-white'}`}>{n}</button>
                        ))}
                        <button disabled={cur === pages} onClick={() => setPage(cur + 1)} className="px-2 py-1 disabled:opacity-30" aria-label="Trang sau">›</button>
                    </div>
                </div>
            </section>

            {/* Hộp thoại xác nhận xóa */}
            {toDelete && (
                <div role="dialog" aria-modal="true" aria-labelledby="del-title" className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
                        <h2 id="del-title" className="font-display text-xl text-[#0f1f3d]">Xóa sản phẩm?</h2>
                        <p className="mt-2 text-sm text-stone-600">Sản phẩm <b>{toDelete.name}</b> sẽ bị xóa khỏi danh mục và website. Thao tác này không thể hoàn tác.</p>
                        <p className="mt-2 text-[11px] text-stone-400">Nếu chỉ muốn ngừng bán, hãy chuyển sang “Tạm ẩn” thay vì xóa.</p>
                        <div className="mt-5 flex justify-end gap-2 text-xs font-semibold">
                            <button onClick={() => setToDelete(null)} disabled={busy} className="rounded border border-stone-300 px-4 py-2.5">Hủy</button>
                            <button onClick={confirmDelete} disabled={busy} className="rounded bg-red-600 px-4 py-2.5 text-white disabled:opacity-60">{busy ? 'Đang xóa…' : 'Xóa sản phẩm'}</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}