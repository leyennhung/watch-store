import type { AdminCategory, Counts } from '@/lib/admin-categories';
import { MENU_LABELS } from '@/lib/admin-categories';

export type Row = {
    c: AdminCategory; idx: string; level: 0 | 1; parentName?: string; kids: number;
    first: boolean; last: boolean; dim?: boolean;
};

type Props = {
    rows: Row[]; counts: Counts; collapsed: Set<string>; reorder: boolean; busy: boolean;
    onToggleOpen: (id: string) => void; onEdit: (c: AdminCategory) => void; onDelete: (c: AdminCategory) => void;
    onToggleStatus: (c: AdminCategory) => void; onMove: (c: AdminCategory, dir: 'up' | 'down') => void;
};

const iconBtn = 'flex h-8 w-8 items-center justify-center rounded border border-stone-200 text-xs hover:bg-stone-50 disabled:opacity-30';

export default function CategoriesTable({ rows, counts, collapsed, reorder, busy, onToggleOpen, onEdit, onDelete, onToggleStatus, onMove }: Props) {
    return (
        <div className="overflow-x-auto">
            <table className="w-full min-w-[960px] text-left text-xs">
                <thead>
                    <tr className="border-b border-stone-200 bg-[#f6f2e9] text-[10px] uppercase tracking-wider text-stone-500">
                        {['Thứ tự', 'Ảnh', 'Tên danh mục & đường dẫn', 'Cấp danh mục', 'Số sản phẩm', 'Vị trí menu', 'Trạng thái', 'Thao tác'].map((h) => <th key={h} className="px-3 py-3 font-semibold">{h}</th>)}
                    </tr>
                </thead>
                <tbody>
                    {rows.map(({ c, idx, level, parentName, kids, first, last, dim }) => {
                        const on = c.status === 'ACTIVE';
                        return (
                            <tr key={c.id} className={`border-b border-stone-100 align-middle ${level ? 'bg-[#fcfaf5]' : ''} ${dim ? 'opacity-60' : ''}`}>
                                <td className="px-3 py-3 font-semibold text-stone-500">{idx}</td>
                                <td className="px-3 py-3">
                                    <div className="h-10 w-10 overflow-hidden rounded bg-stone-100">{c.image && <img src={c.image} alt="" className="h-full w-full object-cover" />}</div>
                                </td>
                                <td className={`px-3 py-3 ${level ? 'pl-8' : ''}`}>
                                    <div className="flex items-center gap-2">
                                        {level === 0 && kids > 0 ? (
                                            <button onClick={() => onToggleOpen(c.id)} aria-expanded={!collapsed.has(c.id)} aria-label={collapsed.has(c.id) ? 'Mở danh mục con' : 'Thu gọn danh mục con'} className="w-4 text-stone-500">{collapsed.has(c.id) ? '▸' : '▾'}</button>
                                        ) : <span className="w-4 text-stone-300">{level ? '└' : ''}</span>}
                                        <span><b className={`block font-display ${level ? 'text-sm' : 'text-base'} text-[#0f1f3d]`}>{c.name}</b><span className="text-[10px] text-stone-400">/{c.slug}</span></span>
                                    </div>
                                </td>
                                <td className="px-3 py-3">
                                    <span className="rounded bg-[#efe9dc] px-2 py-1 text-[10px] text-stone-700">{level === 0 ? 'Danh mục chính' : `Thuộc: ${parentName}`}</span>
                                </td>
                                <td className="whitespace-nowrap px-3 py-3 font-semibold text-[#0f1f3d]">{counts[c.id]?.total ?? 0} sp</td>
                                <td className="px-3 py-3">
                                    <div className="flex flex-wrap gap-1">
                                        {c.menu_positions.length === 0 ? <span className="text-[10px] text-stone-400">—</span> : c.menu_positions.map((m) => (
                                            <span key={m} className={`rounded px-1.5 py-0.5 text-[9px] font-semibold uppercase ${m === 'MENU_MAIN' ? 'bg-[#e6d3a3] text-[#6b5320]' : 'bg-stone-100 text-stone-600'}`}>{MENU_LABELS[m]}</span>
                                        ))}
                                    </div>
                                </td>
                                <td className="px-3 py-3"><span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase ${on ? 'bg-amber-100 text-amber-800' : 'bg-stone-200 text-stone-600'}`}>● {on ? 'Đang hiển thị' : 'Tạm ẩn'}</span></td>
                                <td className="px-3 py-3">
                                    <div className="flex items-center gap-1.5">
                                        {reorder && (<>
                                            <button disabled={busy || first} onClick={() => onMove(c, 'up')} aria-label="Đưa lên" className={iconBtn}>▲</button>
                                            <button disabled={busy || last} onClick={() => onMove(c, 'down')} aria-label="Đưa xuống" className={iconBtn}>▼</button>
                                        </>)}
                                        <button onClick={() => onEdit(c)} aria-label={`Sửa ${c.name}`} title="Sửa" className={iconBtn}>✎</button>
                                        <button disabled={busy} onClick={() => onToggleStatus(c)} aria-label={on ? 'Ẩn danh mục' : 'Hiện danh mục'} title={on ? 'Ẩn khỏi website' : 'Hiện trên website'} className={iconBtn}>{on ? '◉' : '◌'}</button>
                                        <button onClick={() => onDelete(c)} aria-label={`Xóa ${c.name}`} title="Xóa" className={`${iconBtn} text-red-600 hover:bg-red-50`}>✕</button>
                                    </div>
                                </td>
                            </tr>
                        );
                    })}
                    {rows.length === 0 && <tr><td colSpan={8} className="px-3 py-14 text-center text-stone-400">Không có danh mục phù hợp.</td></tr>}
                </tbody>
            </table>
        </div>
    );
}