'use client';
import { useEffect, useState, type FormEvent } from 'react';
import { MENU_LABELS, MENU_POSITIONS, categoryToInput, emptyCategory, validateCategory, type AdminCategory, type CategoryInput, type Errors } from '@/lib/admin-categories';
import { catCreate, catUpdate } from '@/lib/admin-categories-api';
import { slugify } from '@/lib/admin-products';

type Props = { mode: 'create' | 'edit'; category?: AdminCategory; all: AdminCategory[]; onClose: () => void; onSaved: (msg: string) => void };

const inp = 'w-full rounded bg-[#f6f2e9] px-3 py-2.5 text-sm outline-none placeholder:text-stone-400 focus:ring-1 focus:ring-[#9a7b3c] aria-[invalid=true]:ring-1 aria-[invalid=true]:ring-red-500';

export default function CategoryFormDialog({ mode, category, all, onClose, onSaved }: Props) {
    const [v, setV] = useState<CategoryInput>(() => (category ? categoryToInput(category) : emptyCategory()));
    const [slugTouched, setSlugTouched] = useState(mode === 'edit');
    const [errors, setErrors] = useState<Errors>({});
    const [banner, setBanner] = useState('');
    const [busy, setBusy] = useState(false);

    useEffect(() => {
        const h = (e: KeyboardEvent) => { if (e.key === 'Escape' && !busy) onClose(); };
        window.addEventListener('keydown', h);
        return () => window.removeEventListener('keydown', h);
    }, [busy, onClose]);

    const selfId = category?.id;
    const hasKids = !!selfId && all.some((c) => c.parent_id === selfId);
    const parents = all.filter((c) => !c.parent_id && c.id !== selfId);
    const patch = (p: Partial<CategoryInput>) => setV((x) => ({ ...x, ...p }));
    const imgOk = /^(https?:\/\/|\/)\S+$/.test(v.image.trim());

    async function submit(e: FormEvent) {
        e.preventDefault();
        setBanner('');
        const errs = validateCategory(v, all, selfId);
        setErrors(errs);
        if (Object.keys(errs).length) return;
        setBusy(true);
        const r = mode === 'create' ? await catCreate(v) : await catUpdate(selfId!, v);
        setBusy(false);
        if (!r.ok) { if (r.errors) setErrors(r.errors); setBanner(r.message); return; }
        onSaved(mode === 'create' ? `Đã thêm danh mục “${v.name}”.` : `Đã lưu danh mục “${v.name}”.`);
    }

    const err = (k: string) => errors[k] && <p role="alert" className="mt-1 text-[11px] text-red-600">{errors[k]}</p>;
    const lab = 'mb-1.5 block text-[10px] font-semibold uppercase tracking-wider text-stone-600';

    return (
        <div role="dialog" aria-modal="true" aria-labelledby="cat-title" className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
            <form onSubmit={submit} noValidate className="my-8 w-full max-w-xl rounded-2xl bg-white p-6 shadow-2xl">
                <div className="flex items-start justify-between gap-4">
                    <h2 id="cat-title" className="font-display text-2xl text-[#0f1f3d]">{mode === 'create' ? 'Thêm Danh Mục Mới' : `Chỉnh Sửa: ${category?.name}`}</h2>
                    <button type="button" onClick={onClose} disabled={busy} aria-label="Đóng" className="text-stone-400 hover:text-stone-700">✕</button>
                </div>
                {banner && <p role="alert" className="mt-3 rounded bg-red-50 px-3 py-2 text-xs text-red-700">{banner}</p>}

                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                        <label htmlFor="c-name" className={lab}>Tên danh mục *</label>
                        <input id="c-name" autoFocus value={v.name} aria-invalid={!!errors.name} placeholder="Đồng hồ cơ lộ máy (Skeleton)" className={inp}
                            onChange={(e) => patch({ name: e.target.value, ...(slugTouched ? {} : { slug: slugify(e.target.value) }) })} />
                        {err('name')}
                    </div>
                    <div>
                        <label htmlFor="c-slug" className={lab}>Đường dẫn (slug) *</label>
                        <input id="c-slug" value={v.slug} aria-invalid={!!errors.slug} className={inp} onChange={(e) => { setSlugTouched(true); patch({ slug: e.target.value }); }} />
                        {err('slug')}
                    </div>
                    <div>
                        <label htmlFor="c-parent" className={lab}>Danh mục cha</label>
                        <select id="c-parent" value={v.parent_id} disabled={hasKids} aria-invalid={!!errors.parent_id} onChange={(e) => patch({ parent_id: e.target.value })} className={inp}>
                            <option value="">— Danh mục chính —</option>
                            {parents.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                        </select>
                        {hasKids && <p className="mt-1 text-[11px] text-stone-500">Danh mục đang có danh mục con nên luôn là danh mục chính.</p>}
                        {err('parent_id')}
                    </div>
                    <div className="sm:col-span-2">
                        <label htmlFor="c-desc" className={lab}>Mô tả</label>
                        <textarea id="c-desc" rows={3} value={v.description} onChange={(e) => patch({ description: e.target.value })} className={inp} placeholder="Mô tả ngắn hiển thị trên trang danh mục" />
                    </div>
                    <div className="sm:col-span-2">
                        <label htmlFor="c-img" className={lab}>Ảnh đại diện (đường dẫn)</label>
                        <div className="flex gap-3">
                            <input id="c-img" value={v.image} aria-invalid={!!errors.image} onChange={(e) => patch({ image: e.target.value })} placeholder="https://… hoặc /images/…" className={inp} />
                            <div className="h-11 w-11 shrink-0 overflow-hidden rounded bg-stone-100">{v.image && imgOk && <img src={v.image} alt="Xem trước" className="h-full w-full object-cover" />}</div>
                        </div>
                        {err('image')}
                    </div>
                    <div>
                        <span className={lab}>Vị trí hiển thị menu</span>
                        <div className="flex flex-wrap gap-1.5">
                            {MENU_POSITIONS.map((m) => {
                                const on = v.menu_positions.includes(m);
                                return <button key={m} type="button" aria-pressed={on} onClick={() => patch({ menu_positions: on ? v.menu_positions.filter((x) => x !== m) : [...v.menu_positions, m] })}
                                    className={`rounded-full border px-3 py-1 text-[11px] ${on ? 'border-[#0f1f3d] bg-[#0f1f3d] text-white' : 'border-stone-300 text-stone-600'}`}>{MENU_LABELS[m]}</button>;
                            })}
                        </div>
                    </div>
                    <div>
                        <label htmlFor="c-status" className={lab}>Trạng thái</label>
                        <select id="c-status" value={v.status} onChange={(e) => patch({ status: e.target.value as 'ACTIVE' | 'INACTIVE' })} className={inp}>
                            <option value="ACTIVE">Đang hiển thị</option><option value="INACTIVE">Tạm ẩn</option>
                        </select>
                    </div>
                </div>

                <div className="mt-6 flex justify-end gap-2 text-[11px] font-semibold uppercase tracking-wider">
                    <button type="button" onClick={onClose} disabled={busy} className="rounded border border-stone-300 px-4 py-2.5">Hủy</button>
                    <button disabled={busy} className="rounded bg-[#0f1f3d] px-5 py-2.5 text-white disabled:opacity-60">{busy ? 'Đang lưu…' : mode === 'create' ? 'Thêm danh mục' : 'Lưu thay đổi'}</button>
                </div>
            </form>
        </div>
    );
}