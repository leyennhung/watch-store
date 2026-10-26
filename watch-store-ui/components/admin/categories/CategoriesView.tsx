'use client';
import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import { norm } from '@/lib/search';
import { orderedTree, type AdminCategory, type Counts } from '@/lib/admin-categories';
import { catDelete, catMove, catStatus } from '@/lib/admin-categories-api';
import CategoryStats from './CategoryStats';
import CategoriesTable, { type Row } from './CategoriesTable';
import CategoryFormDialog from './CategoryFormDialog';

const PAGE = 8;
type Dialog = { mode: 'create' | 'edit'; cat?: AdminCategory } | null;

export default function CategoriesView({ categories, counts }: { categories: AdminCategory[]; counts: Counts }) {
    const router = useRouter();
    const [q, setQ] = useState('');
    const [level, setLevel] = useState<'all' | 'root' | 'child'>('all');
    const [status, setStatus] = useState<'all' | 'ACTIVE' | 'INACTIVE'>('all');
    const [collapsed, setCollapsed] = useState<Set<string>>(new Set());
    const [reorder, setReorder] = useState(false);
    const [page, setPage] = useState(1);
    const [dialog, setDialog] = useState<Dialog>(null);
    const [toDelete, setToDelete] = useState<AdminCategory | null>(null);
    const [notice, setNotice] = useState('');
    const [busy, setBusy] = useState(false);

    const tree = useMemo(() => orderedTree(categories), [categories]);
    const filtering = !!q.trim() || level !== 'all' || status !== 'all';

    const groups = useMemo(() => {
        const tokens = norm(q).split(/\s+/).filter(Boolean);
        const match = (c: AdminCategory) => {
            const hay = norm(`${c.name} ${c.slug}`);
            if (tokens.length && !tokens.every((t) => hay.includes(t))) return false;
            if (level === 'root' && c.parent_id) return false;
            if (level === 'child' && !c.parent_id) return false;
            return status === 'all' || c.status === status;
        };
        return tree.map(({ root, kids }, ri) => {
            const g: Row[] = [];
            const kidRows: Row[] = kids.map((k, ki) => ({ c: k, idx: `${ri + 1}.${ki + 1}`, level: 1, parentName: root.name, kids: 0, first: ki === 0, last: ki === kids.length - 1 }));
            const shownKids = filtering ? kidRows.filter((r) => match(r.c)) : kidRows;
            const rootMatch = !filtering || match(root);
            if (rootMatch || shownKids.length)
                g.push({ c: root, idx: String(ri + 1).padStart(2, '0'), level: 0, kids: kids.length, first: ri === 0, last: ri === tree.length - 1, dim: !rootMatch });
            if (filtering || !collapsed.has(root.id)) g.push(...shownKids);
            return g;
        }).filter((g) => g.length);
    }, [tree, q, level, status, collapsed, filtering]);

    const pages = Math.max(1, Math.ceil(groups.length / PAGE));
    const cur = Math.min(page, pages);
    const shownGroups = groups.slice((cur - 1) * PAGE, cur * PAGE);
    const rows = shownGroups.flat();
    const parentsWithKids = tree.filter((t) => t.kids.length).map((t) => t.root.id);

    const toggleOpen = (id: string) => setCollapsed((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n; });
    const toggleAll = () => setCollapsed((s) => (s.size ? new Set() : new Set(parentsWithKids)));
    const reset = () => { setQ(''); setLevel('all'); setStatus('all'); setPage(1); };

    async function run(p: Promise<{ ok: boolean; message?: string }>, okMsg: string) {
        setBusy(true);
        const r = await p;
        setBusy(false);
        setNotice(r.ok ? okMsg : r.message ?? 'Thao tác không thành công.');
        if (r.ok) router.refresh();
        return r.ok;
    }

    const kidsOf = (id: string) => categories.filter((c) => c.parent_id === id).length;

    async function confirmDelete() {
        if (!toDelete) return;
        const own = counts[toDelete.id]?.own ?? 0;
        await run(catDelete(toDelete.id, own > 0), `Đã xóa danh mục “${toDelete.name}”.`);
        setToDelete(null);
    }

    function exportCsv() {
        const byId = new Map(categories.map((c) => [c.id, c]));
        const data = [['Thu tu', 'Ten', 'Slug', 'Danh muc cha', 'So san pham', 'Vi tri menu', 'Trang thai'],
        ...tree.flatMap(({ root, kids }, ri) => [root, ...kids].map((c, i) => [
            i === 0 ? String(ri + 1) : `${ri + 1}.${i}`, c.name, c.slug, byId.get(c.parent_id ?? '')?.name ?? '', String(counts[c.id]?.total ?? 0), c.menu_positions.join('|'), c.status,
        ]))];
        const csv = '\uFEFF' + data.map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(',')).join('\n');
        const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' })), download: 'danh-muc.csv' });
        a.click();
        URL.revokeObjectURL(a.href);
    }

    const sel = 'rounded border border-stone-300 bg-white px-3 py-2.5 text-xs outline-none focus:border-[#9a7b3c]';
    const delOwn = toDelete ? counts[toDelete.id]?.own ?? 0 : 0;
    const delKids = toDelete ? kidsOf(toDelete.id) : 0;

    return (
        <div className="mx-auto max-w-7xl space-y-6">
            <div>
                <p className="text-[11px] text-stone-500">ADMIN / SẢN PHẨM &amp; KHO HÀNG / <b className="text-[#9a7b3c]">PHÂN LOẠI DANH MỤC</b></p>
                <span className="mt-3 inline-block rounded border border-stone-200 bg-white px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#9a7b3c]">Hệ thống phân cấp sản phẩm</span>
                <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
                    <div>
                        <h1 className="font-display text-3xl text-[#0f1f3d] md:text-4xl">Quản Lý Danh Mục Sản Phẩm</h1>
                        <p className="mt-1 max-w-md text-sm text-stone-600">Tổ chức, phân loại và quản lý cấu trúc hiển thị danh mục đồng hồ và phụ kiện trên website HORLOGE Genève.</p>
                    </div>
                    <div className="flex flex-wrap gap-2 text-[11px] font-semibold uppercase tracking-wider">
                        <button onClick={() => setReorder((v) => !v)} aria-pressed={reorder} className={`rounded border px-4 py-2.5 ${reorder ? 'border-[#0f1f3d] bg-[#0f1f3d] text-white' : 'border-stone-300 bg-white'}`}>⇅ {reorder ? 'Xong sắp xếp' : 'Sắp xếp thứ tự hiển thị'}</button>
                        <button onClick={exportCsv} className="rounded border border-stone-300 bg-white px-4 py-2.5">↧ Xuất file (CSV)</button>
                        <button onClick={() => setDialog({ mode: 'create' })} className="rounded bg-[#e6b457] px-4 py-2.5 text-[#0f1f3d]">+ Thêm danh mục mới</button>
                    </div>
                </div>
            </div>

            {notice && (
                <p role="status" className="flex items-center justify-between rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs text-emerald-800">
                    {notice}<button onClick={() => setNotice('')} aria-label="Đóng" className="ml-4">✕</button>
                </p>
            )}

            <CategoryStats categories={categories} counts={counts} />

            <section className="rounded-xl border border-stone-200 bg-white p-4">
                <div className="flex flex-wrap items-center gap-3">
                    <label className="flex min-w-[220px] flex-1 items-center gap-2 rounded border border-stone-300 px-3 py-2.5 text-xs">
                        <span className="text-stone-400">⌕</span>
                        <input value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} placeholder="Tìm theo tên danh mục, đường dẫn URL (slug)…" aria-label="Tìm danh mục" className="w-full outline-none" />
                    </label>
                    <select aria-label="Cấp bậc" value={level} onChange={(e) => { setLevel(e.target.value as typeof level); setPage(1); }} className={sel}>
                        <option value="all">Tất cả cấp bậc</option><option value="root">Danh mục chính</option><option value="child">Danh mục con</option>
                    </select>
                    <select aria-label="Trạng thái" value={status} onChange={(e) => { setStatus(e.target.value as typeof status); setPage(1); }} className={sel}>
                        <option value="all">Tất cả trạng thái</option><option value="ACTIVE">Đang hiển thị</option><option value="INACTIVE">Tạm ẩn</option>
                    </select>
                    <button onClick={reset} aria-label="Đặt lại bộ lọc" className="rounded border border-stone-300 px-3 py-2.5 text-xs">↻</button>
                </div>
            </section>

            {reorder && <p className="rounded-lg border border-[#9a7b3c]/40 bg-[#9a7b3c]/10 px-4 py-2.5 text-xs text-[#6b5320]">Chế độ sắp xếp: dùng nút ▲ ▼ để đổi thứ tự trong cùng một cấp. Thay đổi được lưu ngay.</p>}

            <section className="overflow-hidden rounded-xl border border-stone-200 bg-white">
                <CategoriesTable rows={rows} counts={counts} collapsed={collapsed} reorder={reorder && !filtering} busy={busy}
                    onToggleOpen={toggleOpen} onEdit={(c) => setDialog({ mode: 'edit', cat: c })} onDelete={setToDelete}
                    onToggleStatus={(c) => run(catStatus(c.id, c.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE'), c.status === 'ACTIVE' ? `Đã ẩn “${c.name}”.` : `Đã hiện “${c.name}”.`)}
                    onMove={(c, d) => run(catMove(c.id, d), 'Đã cập nhật thứ tự.')} />
                {reorder && filtering && <p className="border-t border-stone-100 px-4 py-2 text-[11px] text-amber-700">Hãy xóa bộ lọc để sắp xếp thứ tự.</p>}

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-stone-200 bg-[#f6f2e9] px-4 py-3 text-xs text-stone-600">
                    <span>Đang hiển thị <b>{shownGroups.length}</b> trên tổng số <b>{groups.length}</b> danh mục gốc
                        {parentsWithKids.length > 0 && <> • <button onClick={toggleAll} className="font-semibold uppercase tracking-wider text-[#9a7b3c] hover:underline">{collapsed.size ? 'Mở rộng tất cả danh mục con' : 'Thu gọn tất cả danh mục con'}</button></>}
                    </span>
                    <div className="flex items-center gap-1">
                        <button disabled={cur === 1} onClick={() => setPage(cur - 1)} className="px-2 py-1 disabled:opacity-30" aria-label="Trang trước">‹</button>
                        {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
                            <button key={n} onClick={() => setPage(n)} aria-current={n === cur} className={`h-7 w-7 rounded ${n === cur ? 'bg-[#0f1f3d] text-white' : 'hover:bg-white'}`}>{n}</button>
                        ))}
                        <button disabled={cur === pages} onClick={() => setPage(cur + 1)} className="px-2 py-1 disabled:opacity-30" aria-label="Trang sau">›</button>
                    </div>
                </div>
            </section>

            <p className="rounded-xl border border-stone-200 bg-white p-4 text-[11px] leading-relaxed text-stone-500">
                <b className="text-[#0f1f3d]">Cơ chế đồng bộ danh mục HORLOGE Genève:</b> thứ tự và trạng thái hiển thị của danh mục được lưu ngay vào dữ liệu và đồng bộ sang thông tin danh mục gắn với từng sản phẩm. Thanh điều hướng và bộ lọc ngoài trang bán lẻ cần được nối với dữ liệu này để thay đổi có hiệu lực.
            </p>

            {dialog && (
                <CategoryFormDialog mode={dialog.mode} category={dialog.cat} all={categories} onClose={() => setDialog(null)}
                    onSaved={(msg) => { setDialog(null); setNotice(msg); router.refresh(); }} />
            )}

            {toDelete && (
                <div role="dialog" aria-modal="true" aria-labelledby="cdel-title" className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
                        <h2 id="cdel-title" className="font-display text-xl text-[#0f1f3d]">Xóa danh mục “{toDelete.name}”?</h2>
                        {delKids > 0 ? (
                            <p className="mt-2 text-sm text-red-700">Danh mục đang có <b>{delKids}</b> danh mục con. Hãy chuyển hoặc xóa các danh mục con trước khi xóa danh mục này.</p>
                        ) : (
                            <>
                                <p className="mt-2 text-sm text-stone-600">Thao tác này không thể hoàn tác.</p>
                                {delOwn > 0 && <p className="mt-2 rounded bg-amber-50 p-3 text-[12px] text-amber-800">Danh mục đang gắn với <b>{delOwn}</b> sản phẩm. Các sản phẩm sẽ được gỡ khỏi danh mục này (sản phẩm không bị xóa).</p>}
                                <p className="mt-2 text-[11px] text-stone-400">Nếu chỉ muốn ngừng hiển thị, hãy chọn “Tạm ẩn” thay vì xóa.</p>
                            </>
                        )}
                        <div className="mt-5 flex justify-end gap-2 text-xs font-semibold">
                            <button onClick={() => setToDelete(null)} disabled={busy} className="rounded border border-stone-300 px-4 py-2.5">Hủy</button>
                            <button onClick={confirmDelete} disabled={busy || delKids > 0} className="rounded bg-red-600 px-4 py-2.5 text-white disabled:opacity-40">{busy ? 'Đang xóa…' : delOwn > 0 ? `Xóa và gỡ khỏi ${delOwn} sản phẩm` : 'Xóa danh mục'}</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}