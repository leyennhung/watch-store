import Link from 'next/link';
import type { Product } from '@/types/watch';
import { availableQty, formatVND, mainImage } from '@/lib/format';
import { STATUS_OPTIONS } from '@/lib/admin-products';
import { LOW } from './ProductStats';

type Props = {
    rows: Product[]; start: number; selected: Set<string>;
    onToggle: (id: string) => void; onToggleAll: () => void; onDelete: (p: Product) => void;
};

function StockBadge({ p }: { p: Product }) {
    const a = availableQty(p);
    if (p.status === 'OUT_OF_STOCK' || a <= 0) return <span className="rounded-full bg-red-50 px-2.5 py-1 text-[10px] font-semibold text-red-700">Hết hàng</span>;
    if (a <= 2) return <span className="rounded-full bg-amber-100 px-2.5 py-1 text-[10px] font-semibold text-amber-800">⚠ Còn {a} chiếc</span>;
    return <span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${a <= LOW ? 'bg-amber-50 text-amber-700' : 'bg-stone-100 text-stone-700'}`}>Còn {a} chiếc</span>;
}

export default function ProductsTable({ rows, start, selected, onToggle, onToggleAll, onDelete }: Props) {
    const allOn = rows.length > 0 && rows.every((p) => selected.has(p.id));
    return (
        <div className="overflow-x-auto">
            <table className="w-full min-w-[980px] text-left text-xs">
                <thead>
                    <tr className="border-b border-stone-200 bg-[#f6f2e9] text-[10px] uppercase tracking-wider text-stone-500">
                        <th className="w-10 px-3 py-3"><input type="checkbox" checked={allOn} onChange={onToggleAll} aria-label="Chọn tất cả" className="accent-[#0f1f3d]" /></th>
                        <th className="w-8 px-1 py-3">#</th>
                        {['Sản phẩm & mã SKU', 'Dòng sản phẩm', 'Màu sắc', 'Giá niêm yết (VND)', 'Tồn kho', 'Trạng thái', 'Hành động'].map((h) => <th key={h} className="px-3 py-3 font-semibold">{h}</th>)}
                    </tr>
                </thead>
                <tbody>
                    {rows.map((p, i) => {
                        const st = STATUS_OPTIONS.find((s) => s.id === p.status)!;
                        const colors = p.colors ?? [];
                        return (
                            <tr key={p.id} className="border-b border-stone-100 align-middle hover:bg-[#fbf8f2]">
                                <td className="px-3 py-3"><input type="checkbox" checked={selected.has(p.id)} onChange={() => onToggle(p.id)} aria-label={`Chọn ${p.name}`} className="accent-[#0f1f3d]" /></td>
                                <td className="px-1 py-3 text-stone-400">{start + i + 1}</td>
                                <td className="px-3 py-3">
                                    <div className="flex items-center gap-3">
                                        <div className="h-12 w-12 shrink-0 overflow-hidden rounded bg-stone-100">{mainImage(p) && <img src={mainImage(p)} alt="" className="h-full w-full object-cover" />}</div>
                                        <span className="min-w-0"><b className="block font-display text-base leading-snug text-[#0f1f3d]">{p.name}</b><span className="text-[10px] text-stone-500">SKU: {p.sku}</span></span>
                                    </div>
                                </td>
                                <td className="px-3 py-3"><span className="rounded bg-[#efe9dc] px-2 py-1 text-[10px] text-stone-700">{p.collection?.name ?? '—'}</span></td>
                                <td className="px-3 py-3">
                                    {colors.length === 0 ? <span className="text-[10px] text-stone-400">—</span> : (
                                        <span className="flex items-center gap-1" title={colors.map((c) => c.name).join(', ')}>
                                            {colors.slice(0, 5).map((c) => <span key={c.id} className="h-4 w-4 rounded-full border border-stone-300" style={{ background: c.hex }} />)}
                                            {colors.length > 5 && <span className="text-[10px] text-stone-500">+{colors.length - 5}</span>}
                                        </span>
                                    )}
                                </td>
                                <td className="whitespace-nowrap px-3 py-3 font-semibold text-[#0f1f3d]">
                                    {formatVND(p.sale_price ?? p.original_price)}
                                    {p.sale_price && <s className="block text-[10px] font-normal text-stone-400">{formatVND(p.original_price)}</s>}
                                </td>
                                <td className="px-3 py-3"><StockBadge p={p} /></td>
                                <td className="px-3 py-3"><span className={`rounded px-2 py-1 text-[10px] font-semibold ${st.cls}`}>{st.label}</span></td>
                                <td className="px-3 py-3">
                                    <div className="flex gap-2 text-[10px] font-semibold uppercase tracking-wider">
                                        <Link href={`/admin/products/${p.id}/edit`} className="rounded border border-stone-300 px-2.5 py-1.5 hover:bg-stone-50">Sửa</Link>
                                        <button onClick={() => onDelete(p)} className="rounded border border-red-200 px-2.5 py-1.5 text-red-600 hover:bg-red-50">Xóa</button>
                                    </div>
                                </td>
                            </tr>
                        );
                    })}
                    {rows.length === 0 && <tr><td colSpan={9} className="px-3 py-14 text-center text-stone-400">Không có sản phẩm phù hợp với bộ lọc.</td></tr>}
                </tbody>
            </table>
        </div>
    );
}