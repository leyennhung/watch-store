import type { ProductStatus } from '@/features/products/types/product.type';
import type { AdminAttribute, AdminProductVariantUpdateRequest } from '@/features/products/types/product-admin.type';

const input = 'w-full rounded-lg border border-stone-200 bg-[#f6f2e9] px-3 py-2.5 text-sm text-[#0f1f3d] outline-none focus:border-[#9a7b3c] disabled:opacity-60';
const statuses: { value: ProductStatus; label: string }[] = [
  { value: 'DRAFT', label: 'Bản nháp' },
  { value: 'ACTIVE', label: 'Đang bán' },
  { value: 'INACTIVE', label: 'Tạm ẩn' },
  { value: 'OUT_OF_STOCK', label: 'Hết hàng' },
];

type Props = {
  isEdit: boolean;
  isExistingVariantValue: (attributeId: number, valueId: number) => boolean;
  attributes: AdminAttribute[];
  selectedAttributeIds: number[];
  selectedValues: Record<number, number[]>;
  newAttributeName: string;
  newValues: Record<number, string>;
  addingAttribute: boolean;
  addingValue: number | null;
  variants: AdminProductVariantUpdateRequest[];
  variantsDirty: boolean;
  loading: boolean;
  busy: boolean;
  setNewAttributeName: (name: string) => void;
  setNewValue: (attributeId: number, value: string) => void;
  onAddAttribute: () => void;
  onAddValue: (attributeId: number) => void;
  onToggleAttribute: (id: number) => void;
  onToggleValue: (attributeId: number, valueId: number) => void;
  onGenerate: () => void;
  onUpdateVariant: (index: number, patch: Partial<AdminProductVariantUpdateRequest>) => void;
  onRemoveVariant: (index: number) => void;
};

export default function AttributesVariantsSection(p: Props) {
  const selected = p.attributes.filter(a => p.selectedAttributeIds.includes(a.id));
  const labelFor = (v: AdminProductVariantUpdateRequest) =>
    v.attributes.map(item =>
      p.attributes.find(a => a.id === item.attributeId)?.values.find(x => x.id === item.attributeValueId)?.value
      ?? `${item.attributeId}:${item.attributeValueId}`,
    ).join(' / ');

  return <>
    <section className="rounded-xl border border-stone-200 bg-white p-5 md:p-6">
      <h2 className="font-display text-xl text-[#0f1f3d]">2. Thuộc tính phiên bản</h2>
      <p className="mt-1 text-xs text-stone-500">
        {p.isEdit ? 'Bộ thuộc tính của sản phẩm được giữ cố định khi chỉnh sửa.' : 'Chọn thuộc tính và các giá trị áp dụng.'}
      </p>
      <div className="mt-5 space-y-5">
        {!p.isEdit && <div className="rounded-xl border border-dashed border-stone-300 bg-[#faf8f3] p-4">
          <h3 className="mb-2 text-sm font-semibold">Thêm thuộc tính mới</h3>
          <div className="flex flex-col gap-2 sm:flex-row">
            <input className={input} maxLength={100} placeholder="Ví dụ: Màu mặt số"
              value={p.newAttributeName} disabled={p.addingAttribute || p.busy}
              onChange={e => p.setNewAttributeName(e.target.value)} />
            <button type="button" disabled={p.addingAttribute || p.busy || !p.newAttributeName.trim()}
              onClick={p.onAddAttribute}
              className="shrink-0 rounded-lg bg-[#0f1f3d] px-4 py-2 text-xs text-white disabled:opacity-50">
              {p.addingAttribute ? 'Đang thêm...' : '+ Thêm thuộc tính'}
            </button>
          </div>
        </div>}
        <div className="flex flex-wrap gap-2">
          {p.attributes.map(a => <button key={a.id} type="button" disabled={p.isEdit || p.busy}
            onClick={() => p.onToggleAttribute(a.id)}
            className={`rounded-full border px-3 py-1.5 text-xs disabled:cursor-not-allowed ${p.selectedAttributeIds.includes(a.id) ? 'border-[#0f1f3d] bg-[#0f1f3d] text-white' : 'border-stone-300 text-stone-600'}`}>
            {a.name}
          </button>)}
          {!p.loading && !p.attributes.length && <span className="text-xs text-stone-500">Chưa có thuộc tính.</span>}
        </div>
        {selected.map(a => <div key={a.id} className="rounded-xl border border-stone-200 p-4">
          <h3 className="mb-3 text-sm font-semibold">{a.name}</h3>
          <div className="flex flex-wrap gap-2">
            {a.values.map(v => {
              const on = (p.selectedValues[a.id] ?? []).includes(v.id);
              const locked = p.isEdit && on && p.isExistingVariantValue(a.id, v.id);
              return <button key={v.id} type="button" disabled={p.busy || locked}
                title={locked ? 'Giá trị đang được phiên bản đã lưu sử dụng' : undefined}
                onClick={() => p.onToggleValue(a.id, v.id)}
                className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs disabled:cursor-not-allowed ${on ? 'border-[#9a7b3c] bg-[#f6f2e9] text-[#9a7b3c]' : 'border-stone-200 text-stone-600'}`}>
                {v.colorCode && <span className="h-3.5 w-3.5 rounded-full border" style={{ backgroundColor: v.colorCode }} />}
                {v.value}{on && ' ✓'}{locked && ' 🔒'}
              </button>;
            })}
          </div>
          <div className="mt-4 flex gap-2">
            <input className={input} maxLength={100} placeholder={`Thêm giá trị ${a.name}`}
              value={p.newValues[a.id] ?? ''} disabled={p.addingValue !== null || p.busy}
              onChange={e => p.setNewValue(a.id, e.target.value)} />
            <button type="button" disabled={p.addingValue !== null || p.busy || !p.newValues[a.id]?.trim()}
              onClick={() => p.onAddValue(a.id)}
              className="shrink-0 rounded-lg bg-[#0f1f3d] px-4 text-xs text-white disabled:opacity-50">
              {p.addingValue === a.id ? 'Đang thêm...' : '+ Thêm'}
            </button>
          </div>
        </div>)}
      </div>
    </section>
    <section className="rounded-xl border border-stone-200 bg-white p-5 md:p-6">
      <h2 className="font-display text-xl text-[#0f1f3d]">3. Phiên bản & giá bán</h2>
      <div className="mt-5 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <p className="text-xs text-stone-500">Đã có {p.variants.length} phiên bản.</p>
          <button type="button" disabled={p.busy || p.loading} onClick={p.onGenerate}
            className="rounded-lg bg-[#0f1f3d] px-4 py-2.5 text-xs text-white disabled:opacity-50">
            Tạo các phiên bản
          </button>
        </div>
        {p.variantsDirty && <p className="rounded-lg bg-amber-50 p-3 text-xs text-amber-800">Thuộc tính đã thay đổi. Vui lòng tạo lại các phiên bản.</p>}
        {!p.variants.length && <p className="rounded-lg border border-dashed p-6 text-center text-xs text-stone-500">Chọn thuộc tính và nhấn Tạo các phiên bản.</p>}
        {p.variants.map((v, i) => <div key={v.id != null ? `saved-${v.id}` : `new-${v.combinationKey}`} className="rounded-xl border border-stone-200 p-4">
          <div className="mb-4 flex justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold">Phiên bản #{i + 1}{v.id != null && <span className="ml-2 text-xs font-normal text-stone-400">ID: {v.id}</span>}</h3>
              <p className="mt-1 text-xs text-[#9a7b3c]">{labelFor(v)}</p>
            </div>
            <button type="button" disabled={p.busy || (v.id != null && v.status === 'INACTIVE')}
              onClick={() => p.onRemoveVariant(i)}
              className="text-xs text-red-600 disabled:cursor-not-allowed disabled:opacity-40">
              {v.id == null ? 'Xóa phiên bản' : v.status === 'INACTIVE' ? 'Đã tạm ẩn' : 'Tạm ẩn phiên bản'}
            </button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="space-y-1 text-xs">SKU *
              <input className={input} disabled={p.busy} value={v.sku}
                onChange={e => p.onUpdateVariant(i, { sku: e.target.value.toUpperCase() })} />
            </label>
            <label className="space-y-1 text-xs">Trạng thái
              <select className={input} disabled={p.busy} value={v.status ?? 'ACTIVE'}
                onChange={e => p.onUpdateVariant(i, { status: e.target.value as ProductStatus })}>
                {statuses.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
              </select>
            </label>
            <label className="space-y-1 text-xs">Giá gốc (VND) *
              <input type="number" min={0} className={input} disabled={p.busy} value={v.originalPrice}
                onChange={e => p.onUpdateVariant(i, { originalPrice: Number(e.target.value) })} />
            </label>
            <label className="space-y-1 text-xs">Giá khuyến mãi (VND)
              <input type="number" min={0} className={input} disabled={p.busy} value={v.salePrice ?? ''}
                onChange={e => p.onUpdateVariant(i, { salePrice: e.target.value === '' ? null : Number(e.target.value) })} />
            </label>
          </div>
          <p className="mt-4 break-all text-[11px] text-stone-400">Combination key: {v.combinationKey}</p>
        </div>)}
      </div>
    </section>
  </>;
}
