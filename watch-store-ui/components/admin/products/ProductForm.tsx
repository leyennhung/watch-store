'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useState, type FormEvent, type MouseEvent as ReactMouseEvent, type ReactNode } from 'react';
import type { Movement } from '@/types/watch';
import { STATUS_OPTIONS, colorStockTotal, slugify, validateProduct, type Errors, type Meta, type ProductInput } from '@/lib/admin-products';
import { apiCreate, apiDelete, apiUpdate } from '@/lib/admin-api';
import { formatVND } from '@/lib/format';
import ColorVariantsEditor from './ColorVariantsEditor';
import ImageGalleryEditor from './ImageGalleryEditor';

type Props = { mode: 'create' | 'edit'; initial: ProductInput; meta: Meta; productId?: string; updatedAt?: string };

const inp = 'w-full rounded bg-[#f6f2e9] px-3 py-2.5 text-sm outline-none placeholder:text-stone-400 focus:ring-1 focus:ring-[#9a7b3c] aria-[invalid=true]:ring-1 aria-[invalid=true]:ring-red-500';
const MOVEMENT_TYPES: Movement['type'][] = ['AUTOMATIC', 'MANUAL', 'QUARTZ', 'SOLAR', 'KINETIC', 'SPRING_DRIVE'];

function Section({ n, title, hint, children }: { n: number; title: string; hint?: string; children: ReactNode }) {
    return (
        <section className="rounded-xl border border-stone-200 bg-white p-5 md:p-6">
            <h2 className="font-display text-xl text-[#0f1f3d]"><span className="mr-2 text-[#9a7b3c]">{n}.</span>{title}</h2>
            {hint && <p className="mt-1 text-[11px] text-stone-500">{hint}</p>}
            <div className="mt-5">{children}</div>
        </section>
    );
}
function Card({ title, children }: { title: string; children: ReactNode }) {
    return (
        <section className="rounded-xl border border-stone-200 bg-white p-5">
            <h3 className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#9a7b3c]">{title}</h3>
            <div className="mt-3 space-y-3">{children}</div>
        </section>
    );
}
function L({ label, error, id, children, className = '' }: { label: string; error?: string; id?: string; children: ReactNode; className?: string }) {
    return (
        <div className={className}>
            <label htmlFor={id} className="mb-1.5 block text-[10px] font-semibold uppercase tracking-wider text-stone-600">{label}</label>
            {children}
            {error && <p role="alert" className="mt-1 text-[11px] text-red-600">{error}</p>}
        </div>
    );
}

export default function ProductForm({ mode, initial, meta, productId, updatedAt }: Props) {
    const router = useRouter();
    const [v, setV] = useState<ProductInput>(initial);
    const [errors, setErrors] = useState<Errors>({});
    const [banner, setBanner] = useState('');
    const [busy, setBusy] = useState(false);
    const [slugTouched, setSlugTouched] = useState(mode === 'edit');
    const [confirmDel, setConfirmDel] = useState(false);
    const [initialJson, setInitialJson] = useState(() => JSON.stringify(initial));
    const dirty = useMemo(() => JSON.stringify(v) !== initialJson, [v, initialJson]);

    useEffect(() => {
        if (!dirty) return;
        const h = (e: BeforeUnloadEvent) => { e.preventDefault(); };
        window.addEventListener('beforeunload', h);
        return () => window.removeEventListener('beforeunload', h);
    }, [dirty]);

    const patch = (p: Partial<ProductInput>) => setV((x) => ({ ...x, ...p }));
    const spec = (p: Partial<ProductInput['spec']>) => setV((x) => ({ ...x, spec: { ...x.spec, ...p } }));
    const num = (s: string) => (s === '' ? 0 : Number(s));

    const hasColors = v.colors.length > 0;
    const stock = hasColors ? colorStockTotal(v.colors) : v.stock_quantity;
    const available = stock - v.reserved_quantity;
    const off = v.sale_price && v.original_price > 0 ? Math.round((1 - v.sale_price / v.original_price) * 100) : 0;
    const selectedMovement = meta.movements.find((m) => m.id === v.movement_id);
    const listHref = '/admin/products';

    async function onSubmit(e: FormEvent) {
        e.preventDefault();
        setBanner('');
        const errs = validateProduct(v, meta.taken);
        setErrors(errs);
        if (Object.keys(errs).length) {
            setBanner('Vui lòng kiểm tra lại các trường được đánh dấu.');
            setTimeout(() => document.querySelector('[aria-invalid="true"], [role="alert"]')?.scrollIntoView({ block: 'center', behavior: 'smooth' }), 0);
            return;
        }
        setBusy(true);
        const r = mode === 'create' ? await apiCreate(v) : await apiUpdate(productId!, v);
        setBusy(false);
        if (!r.ok) { if (r.errors) setErrors(r.errors); setBanner(r.message); return; }
        setInitialJson(JSON.stringify(v)); // tránh cảnh báo rời trang
        router.push(`${listHref}?saved=${mode === 'create' ? 'created' : 'updated'}`);
        router.refresh();
    }

    async function doDelete() {
        setBusy(true);
        const r = await apiDelete(productId!);
        setBusy(false);
        if (!r.ok) { setBanner(r.message); setConfirmDel(false); return; }
        setInitialJson(JSON.stringify(v));
        router.push(`${listHref}?saved=deleted`);
        router.refresh();
    }

    const cancel = (e: ReactMouseEvent) => { if (dirty && !confirm('Bạn có thay đổi chưa lưu. Rời trang?')) e.preventDefault(); else setInitialJson(JSON.stringify(v)); };

    return (
        <form onSubmit={onSubmit} noValidate className="mx-auto max-w-7xl pb-24">
            {/* Đầu trang */}
            <p className="text-[11px] text-stone-500">ADMIN / SẢN PHẨM &amp; KHO HÀNG / <Link href={listHref} className="hover:underline">DANH SÁCH SẢN PHẨM</Link> / <b className="text-[#9a7b3c]">{mode === 'create' ? 'THÊM MỚI' : 'CHỈNH SỬA'}</b></p>
            <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
                <div>
                    <h1 className="font-display text-3xl text-[#0f1f3d] md:text-4xl">{mode === 'create' ? 'Thêm Sản Phẩm Mới' : `Chỉnh Sửa Sản Phẩm: ${initial.name}`}</h1>
                    <p className="mt-2 flex flex-wrap items-center gap-2 text-[11px] text-stone-500">
                        <span className={`rounded px-2 py-0.5 font-semibold ${STATUS_OPTIONS.find((s) => s.id === v.status)!.cls}`}>{STATUS_OPTIONS.find((s) => s.id === v.status)!.label}</span>
                        {mode === 'edit' && <>ID: {productId?.slice(0, 8)}… · Cập nhật: {updatedAt?.replace('T', ' ')}</>}
                    </p>
                </div>
                <div className="flex flex-wrap gap-2 text-[11px] font-semibold uppercase tracking-wider">
                    {mode === 'edit' && <Link href={`/products/${initial.slug}`} target="_blank" className="rounded border border-stone-300 bg-white px-4 py-2.5">Xem trên website</Link>}
                    <Link href={listHref} onClick={cancel} className="rounded border border-stone-300 bg-white px-4 py-2.5">Hủy</Link>
                    <button disabled={busy} className="rounded bg-[#e6b457] px-4 py-2.5 text-[#0f1f3d] disabled:opacity-60">{busy ? 'Đang lưu…' : mode === 'create' ? 'Tạo sản phẩm' : 'Lưu thay đổi'}</button>
                </div>
            </div>

            {banner && <p role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-700">{banner}</p>}

            <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_320px]">
                {/* ====== CỘT CHÍNH ====== */}
                <div className="space-y-6">
                    <Section n={1} title="Thông tin cơ bản" hint="Tên, mã SKU, đường dẫn và mô tả hiển thị trên website.">
                        <div className="grid gap-4 sm:grid-cols-2">
                            <L label="Tên sản phẩm *" id="name" error={errors.name} className="sm:col-span-2">
                                <input id="name" value={v.name} aria-invalid={!!errors.name} placeholder="Chronographe Squelette Navy"
                                    onChange={(e) => patch({ name: e.target.value, ...(slugTouched ? {} : { slug: slugify(e.target.value) }) })} className={inp} />
                            </L>
                            <L label="Mã SKU *" id="sku" error={errors.sku}><input id="sku" value={v.sku} aria-invalid={!!errors.sku} onChange={(e) => patch({ sku: e.target.value.toUpperCase() })} placeholder="HG-01-SN-01" className={inp} /></L>
                            <L label="Đường dẫn (slug) *" id="slug" error={errors.slug}><input id="slug" value={v.slug} aria-invalid={!!errors.slug} onChange={(e) => { setSlugTouched(true); patch({ slug: e.target.value }); }} className={inp} /></L>
                            <L label="Thương hiệu *" id="brand" error={errors.brand_id}>
                                <select id="brand" value={v.brand_id} aria-invalid={!!errors.brand_id} onChange={(e) => patch({ brand_id: e.target.value })} className={inp}>
                                    <option value="">— Chọn —</option>{meta.brands.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                                </select>
                            </L>
                            <L label="Dòng sản phẩm" id="collection">
                                <select id="collection" value={v.collection_id} onChange={(e) => patch({ collection_id: e.target.value })} className={inp}>
                                    <option value="">— Không thuộc dòng nào —</option>{meta.collections.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                                </select>
                            </L>
                            <L label="Đối tượng" id="gender">
                                <select id="gender" value={v.gender} onChange={(e) => patch({ gender: e.target.value as ProductInput['gender'] })} className={inp}>
                                    <option value="MEN">Nam</option><option value="WOMEN">Nữ</option><option value="UNISEX">Unisex</option>
                                </select>
                            </L>
                            <div>
                                <span className="mb-1.5 block text-[10px] font-semibold uppercase tracking-wider text-stone-600">Danh mục</span>
                                <div className="flex flex-wrap gap-1.5">
                                    {meta.categories.map((c) => {
                                        const on = v.category_ids.includes(c.id);
                                        return <button key={c.id} type="button" aria-pressed={on} onClick={() => patch({ category_ids: on ? v.category_ids.filter((i) => i !== c.id) : [...v.category_ids, c.id] })}
                                            className={`rounded-full border px-3 py-1 text-[11px] ${on ? 'border-[#0f1f3d] bg-[#0f1f3d] text-white' : 'border-stone-300 text-stone-600'}`}>{c.name}</button>;
                                    })}
                                </div>
                            </div>
                            <L label="Mô tả sản phẩm" id="desc" className="sm:col-span-2">
                                <textarea id="desc" rows={5} value={v.description} onChange={(e) => patch({ description: e.target.value })} className={inp} placeholder="Mô tả ngắn về bộ máy, vật liệu, điểm nổi bật…" />
                                <p className="mt-1 text-right text-[10px] text-stone-400">{v.description.length} ký tự</p>
                            </L>
                        </div>
                    </Section>

                    <Section n={2} title="Thông số kỹ thuật chi tiết" hint="Các thông số này hiển thị trong bảng thông số ở trang sản phẩm.">
                        <div className="grid gap-4 sm:grid-cols-2">
                            <L label="Bộ máy (Calibre)" id="movement" error={errors.movement_id} className="sm:col-span-2">
                                <select id="movement" value={v.movement_id} aria-invalid={!!errors.movement_id} onChange={(e) => patch({ movement_id: e.target.value })} className={inp}>
                                    <option value="">— Chưa chọn —</option>
                                    {meta.movements.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                                    <option value="__new__">＋ Tạo calibre mới…</option>
                                </select>
                                {selectedMovement && <p className="mt-1 text-[11px] text-stone-500">{selectedMovement.type} · {selectedMovement.jewel_count ?? '—'} chân kính · trữ cót {selectedMovement.power_reserve ?? '—'}h · {selectedMovement.frequency?.toLocaleString('vi-VN') ?? '—'} vph</p>}
                            </L>
                            {v.movement_id === '__new__' && (
                                <div className="grid gap-3 rounded-lg border border-dashed border-stone-300 p-3 sm:col-span-2 sm:grid-cols-5">
                                    <input aria-label="Tên calibre" placeholder="Tên calibre" value={v.newMovement.name} onChange={(e) => patch({ newMovement: { ...v.newMovement, name: e.target.value } })} className={`${inp} sm:col-span-2`} />
                                    <select aria-label="Loại bộ máy" value={v.newMovement.type} onChange={(e) => patch({ newMovement: { ...v.newMovement, type: e.target.value as Movement['type'] } })} className={inp}>{MOVEMENT_TYPES.map((t) => <option key={t}>{t}</option>)}</select>
                                    <input aria-label="Trữ cót (giờ)" type="number" min={0} placeholder="Trữ cót (h)" value={v.newMovement.power_reserve || ''} onChange={(e) => patch({ newMovement: { ...v.newMovement, power_reserve: num(e.target.value) } })} className={inp} />
                                    <input aria-label="Số chân kính" type="number" min={0} placeholder="Chân kính" value={v.newMovement.jewel_count || ''} onChange={(e) => patch({ newMovement: { ...v.newMovement, jewel_count: num(e.target.value) } })} className={inp} />
                                </div>
                            )}
                            <L label="Chất liệu vỏ" id="case"><input id="case" value={v.spec.case_material} onChange={(e) => spec({ case_material: e.target.value })} placeholder="Thép 316L" className={inp} /></L>
                            <L label="Kính" id="crystal"><input id="crystal" value={v.spec.crystal} onChange={(e) => spec({ crystal: e.target.value })} placeholder="Sapphire" className={inp} /></L>
                            <L label="Đường kính mặt (mm)" id="dia"><input id="dia" type="number" step="0.1" min={0} value={v.spec.case_diameter_mm || ''} onChange={(e) => spec({ case_diameter_mm: num(e.target.value) })} className={inp} /></L>
                            <L label="Độ dày vỏ (mm)" id="thick"><input id="thick" type="number" step="0.1" min={0} value={v.spec.case_thickness_mm || ''} onChange={(e) => spec({ case_thickness_mm: num(e.target.value) })} className={inp} /></L>
                            <L label="Màu mặt số" id="dial"><input id="dial" value={v.spec.dial_color} onChange={(e) => spec({ dial_color: e.target.value })} className={inp} /></L>
                            <L label="Chất liệu dây" id="strap"><input id="strap" value={v.spec.strap_material} onChange={(e) => spec({ strap_material: e.target.value })} placeholder="Da cá sấu" className={inp} /></L>
                            <L label="Màu dây" id="strapc"><input id="strapc" value={v.spec.strap_color} onChange={(e) => spec({ strap_color: e.target.value })} className={inp} /></L>
                            <L label="Loại khóa" id="clasp"><input id="clasp" value={v.spec.clasp_type} onChange={(e) => spec({ clasp_type: e.target.value })} placeholder="Khóa gập" className={inp} /></L>
                            <L label="Chống nước" id="wr">
                                <div className="flex gap-2">
                                    <input id="wr" type="number" min={0} value={v.spec.water_resistance || ''} onChange={(e) => spec({ water_resistance: num(e.target.value) })} className={inp} />
                                    <select aria-label="Đơn vị" value={v.spec.water_resistance_unit} onChange={(e) => spec({ water_resistance_unit: e.target.value as 'METER' | 'BAR' | 'ATM' })} className={`${inp} w-24`}><option value="METER">m</option><option value="BAR">bar</option><option value="ATM">ATM</option></select>
                                </div>
                            </L>
                        </div>
                    </Section>

                    <Section n={3} title="Màu sắc & phiên bản" hint="Đồng hồ có nhiều màu? Thêm từng màu, đặt tồn kho riêng và chọn ảnh đại diện cho màu đó.">
                        <ColorVariantsEditor colors={v.colors} images={v.images} onChange={(colors) => patch({ colors })} error={errors.colors} />
                    </Section>

                    <Section n={4} title="Thư viện hình ảnh sản phẩm" hint="Ảnh đầu tiên (ảnh chính) được dùng làm ảnh đại diện ở danh sách và thẻ sản phẩm.">
                        <ImageGalleryEditor images={v.images} onChange={(images) => patch({ images })} error={errors.images} />
                    </Section>
                </div>

                {/* ====== CỘT PHẢI ====== */}
                <div className="space-y-5 lg:sticky lg:top-24 lg:self-start">
                    <Card title="Giá bán sản phẩm">
                        <L label="Giá niêm yết (VND) *" id="price" error={errors.original_price}><input id="price" type="number" min={0} step={1000000} value={v.original_price || ''} aria-invalid={!!errors.original_price} onChange={(e) => patch({ original_price: num(e.target.value) })} className={inp} /></L>
                        <L label="Giá khuyến mãi (VND)" id="sale" error={errors.sale_price}><input id="sale" type="number" min={0} step={1000000} value={v.sale_price ?? ''} aria-invalid={!!errors.sale_price} onChange={(e) => patch({ sale_price: e.target.value === '' ? null : Number(e.target.value) })} placeholder="Để trống nếu không giảm" className={inp} /></L>
                        {off > 0 && <p className="text-[11px] text-emerald-700">Giảm {off}% · khách trả {formatVND(v.sale_price!)}</p>}
                    </Card>

                    <Card title="Quản lý kho hàng">
                        {hasColors ? (
                            <p className="rounded bg-[#f6f2e9] p-3 text-[11px] text-stone-600">Tồn kho = tổng các màu: <b className="text-[#0f1f3d]">{stock}</b> chiếc. Chỉnh ở mục “Màu sắc & phiên bản”.</p>
                        ) : (
                            <L label="Số lượng tồn kho" id="stock" error={errors.stock_quantity}><input id="stock" type="number" min={0} step={1} value={v.stock_quantity} aria-invalid={!!errors.stock_quantity} onChange={(e) => patch({ stock_quantity: num(e.target.value) })} className={inp} /></L>
                        )}
                        <L label="Đang giữ chỗ (đơn chờ)" id="reserved" error={errors.reserved_quantity}><input id="reserved" type="number" min={0} step={1} value={v.reserved_quantity} aria-invalid={!!errors.reserved_quantity} onChange={(e) => patch({ reserved_quantity: num(e.target.value) })} className={inp} /></L>
                        <p className={`text-[11px] ${available <= 0 ? 'text-red-600' : 'text-stone-500'}`}>Khả dụng để bán: <b>{Math.max(available, 0)}</b> chiếc</p>
                    </Card>

                    <Card title="Trạng thái website">
                        <L label="Hiển thị" id="status">
                            <select id="status" value={v.status} onChange={(e) => patch({ status: e.target.value as ProductInput['status'] })} className={inp}>
                                {STATUS_OPTIONS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
                            </select>
                        </L>
                        {v.status === 'ACTIVE' && available <= 0 && <p className="rounded bg-amber-50 p-2 text-[11px] text-amber-800">Sản phẩm đang bán nhưng hết hàng — cân nhắc chuyển sang “Hết hàng”.</p>}
                    </Card>

                    <Card title="Chính sách & cam kết">
                        <L label="Bảo hành" id="warranty" error={errors.warranty}>
                            <div className="flex gap-2">
                                <input id="warranty" type="number" min={1} value={v.warranty.duration || ''} onChange={(e) => patch({ warranty: { ...v.warranty, duration: num(e.target.value) } })} className={inp} />
                                <select aria-label="Đơn vị bảo hành" value={v.warranty.unit} onChange={(e) => patch({ warranty: { ...v.warranty, unit: e.target.value as 'MONTH' | 'YEAR' } })} className={`${inp} w-28`}><option value="YEAR">năm</option><option value="MONTH">tháng</option></select>
                            </div>
                        </L>
                    </Card>

                    {mode === 'edit' && (
                        <Card title="Vùng nguy hiểm">
                            <p className="text-[11px] text-stone-500">Xóa sản phẩm khỏi danh mục và website. Không thể hoàn tác.</p>
                            <button type="button" onClick={() => setConfirmDel(true)} className="w-full rounded border border-red-300 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-red-600 hover:bg-red-50">Xóa sản phẩm</button>
                        </Card>
                    )}
                </div>
            </div>

            {/* Thanh lưu cố định */}
            <div className="sticky bottom-4 z-20 mt-8 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-stone-200 bg-white/95 px-5 py-3 shadow-lg backdrop-blur">
                <span className="text-xs text-stone-500">{dirty ? <><b className="text-amber-700">●</b> Có thay đổi chưa lưu</> : 'Chưa có thay đổi'}</span>
                <span className="flex gap-2 text-[11px] font-semibold uppercase tracking-wider">
                    <Link href={listHref} onClick={cancel} className="rounded border border-stone-300 px-4 py-2.5">Hủy</Link>
                    <button disabled={busy || (mode === 'edit' && !dirty)} className="rounded bg-[#0f1f3d] px-5 py-2.5 text-white disabled:opacity-50">{busy ? 'Đang lưu…' : mode === 'create' ? 'Tạo sản phẩm' : 'Lưu thay đổi'}</button>
                </span>
            </div>

            {confirmDel && (
                <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
                        <h2 className="font-display text-xl text-[#0f1f3d]">Xóa sản phẩm?</h2>
                        <p className="mt-2 text-sm text-stone-600">Sản phẩm <b>{initial.name}</b> sẽ bị xóa vĩnh viễn.</p>
                        <div className="mt-5 flex justify-end gap-2 text-xs font-semibold">
                            <button type="button" onClick={() => setConfirmDel(false)} className="rounded border border-stone-300 px-4 py-2.5">Hủy</button>
                            <button type="button" onClick={doDelete} disabled={busy} className="rounded bg-red-600 px-4 py-2.5 text-white disabled:opacity-60">{busy ? 'Đang xóa…' : 'Xóa'}</button>
                        </div>
                    </div>
                </div>
            )}
        </form>
    );
}