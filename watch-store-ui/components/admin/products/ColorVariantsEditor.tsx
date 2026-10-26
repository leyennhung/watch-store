'use client';
import type { ProductColor } from '@/types/watch';
import { colorStockTotal, type ImageInput } from '@/lib/admin-products';

const PRESETS = [
    { name: 'Đen', hex: '#1c1917' }, { name: 'Trắng', hex: '#f5f5f4' }, { name: 'Xanh navy', hex: '#0f1f3d' },
    { name: 'Bạc', hex: '#c9ccd1' }, { name: 'Vàng hồng', hex: '#d9a98a' }, { name: 'Vàng', hex: '#c9a24b' },
    { name: 'Nâu', hex: '#7a4b2a' }, { name: 'Xanh lá', hex: '#1f5f4a' }, { name: 'Xám', hex: '#78716c' },
];
const uid = () => Math.random().toString(36).slice(2, 8);
const cell = 'rounded bg-[#f6f2e9] px-3 py-2 text-xs outline-none focus:ring-1 focus:ring-[#9a7b3c]';

type Props = { colors: ProductColor[]; images: ImageInput[]; onChange: (c: ProductColor[]) => void; error?: string };

export default function ColorVariantsEditor({ colors, images, onChange, error }: Props) {
    const upd = (id: string, patch: Partial<ProductColor>) => onChange(colors.map((c) => (c.id === id ? { ...c, ...patch } : c)));
    const add = (name = '', hex = '#0f1f3d') => onChange([...colors, { id: uid(), name, hex, stock_quantity: 0 }]);
    const remove = (id: string) => onChange(colors.filter((c) => c.id !== id));
    const makeDefault = (id: string) => { const c = colors.find((x) => x.id === id)!; onChange([c, ...colors.filter((x) => x.id !== id)]); };
    const used = new Set(colors.map((c) => c.name.trim().toLowerCase()));

    return (
        <div>
            <div className="flex flex-wrap items-center gap-2">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-stone-500">Chọn nhanh:</span>
                {PRESETS.map((p) => {
                    const taken = used.has(p.name.toLowerCase());
                    return (
                        <button key={p.name} type="button" disabled={taken} onClick={() => add(p.name, p.hex)} title={taken ? 'Đã thêm' : `Thêm màu ${p.name}`}
                            className="flex items-center gap-1.5 rounded-full border border-stone-300 bg-white px-2.5 py-1 text-[11px] hover:border-[#9a7b3c] disabled:opacity-40">
                            <span className="h-3.5 w-3.5 rounded-full border border-stone-300" style={{ background: p.hex }} />{p.name}
                        </button>
                    );
                })}
                <button type="button" onClick={() => add()} className="rounded-full bg-[#0f1f3d] px-3 py-1 text-[11px] font-semibold text-white">+ Thêm màu khác</button>
            </div>

            {colors.length === 0 ? (
                <p className="mt-4 rounded-lg border border-dashed border-stone-300 p-5 text-center text-xs text-stone-500">
                    Chưa có màu nào. Sản phẩm sẽ dùng một phiên bản duy nhất và tồn kho nhập ở mục “Quản lý kho hàng”.
                </p>
            ) : (
                <ul className="mt-4 space-y-2.5">
                    {colors.map((c, idx) => (
                        <li key={c.id} className="grid items-center gap-2 rounded-lg border border-stone-200 p-3 md:grid-cols-[auto_1fr_100px_1fr_auto]">
                            <div className="flex items-center gap-2">
                                <input type="color" value={/^#[0-9a-fA-F]{6}$/.test(c.hex) ? c.hex : '#000000'} onChange={(e) => upd(c.id, { hex: e.target.value })} aria-label={`Chọn màu ${c.name || idx + 1}`} className="h-9 w-9 cursor-pointer rounded border border-stone-300 bg-transparent p-0.5" />
                                <input value={c.hex} onChange={(e) => upd(c.id, { hex: e.target.value })} aria-label="Mã màu HEX" maxLength={7} className={`${cell} w-24 font-mono`} />
                            </div>
                            <div className="flex items-center gap-2">
                                <input value={c.name} onChange={(e) => upd(c.id, { name: e.target.value })} placeholder="Tên màu (vd: Xanh navy)" aria-label="Tên màu" className={`${cell} w-full`} />
                                {idx === 0 && <span className="shrink-0 rounded bg-[#9a7b3c]/15 px-2 py-1 text-[9px] font-semibold uppercase tracking-wider text-[#8a6a25]">Mặc định</span>}
                            </div>
                            <input type="number" min={0} step={1} value={c.stock_quantity} onChange={(e) => upd(c.id, { stock_quantity: Math.max(0, Math.floor(Number(e.target.value) || 0)) })} aria-label="Tồn kho của màu" title="Tồn kho" className={cell} />
                            <select value={c.image_url ?? ''} onChange={(e) => upd(c.id, { image_url: e.target.value || undefined })} aria-label="Ảnh của màu" className={cell}>
                                <option value="">— Ảnh của màu (tùy chọn) —</option>
                                {images.map((im, i) => <option key={im.url + i} value={im.url}>Ảnh {i + 1}{im.type === 'MAIN' ? ' (chính)' : ''}</option>)}
                            </select>
                            <div className="flex gap-1 text-[10px] font-semibold">
                                {idx > 0 && <button type="button" onClick={() => makeDefault(c.id)} className="rounded border border-stone-300 px-2 py-2 hover:bg-stone-50" title="Đặt làm màu mặc định">★</button>}
                                <button type="button" onClick={() => remove(c.id)} aria-label="Xóa màu" className="rounded border border-red-200 px-2 py-2 text-red-600 hover:bg-red-50">✕</button>
                            </div>
                        </li>
                    ))}
                </ul>
            )}

            {colors.length > 0 && <p className="mt-3 text-[11px] text-stone-500">Tổng tồn kho các màu: <b className="text-[#0f1f3d]">{colorStockTotal(colors)}</b> chiếc — tự động dùng làm tồn kho sản phẩm. Màu đầu tiên là màu mặc định.</p>}
            {error && <p role="alert" className="mt-2 text-[11px] text-red-600">{error}</p>}
        </div>
    );
}