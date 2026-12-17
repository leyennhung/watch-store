import type { ProductStatus, WarrantyUnit } from '@/features/products/types/product.type';
import type { ProductFormValues } from '@/features/products/types/product-admin.type';
import { CheckCircle2, Image as ImageIcon, Layers3, ListChecks, Tags } from 'lucide-react';

const input = 'w-full rounded-lg border border-stone-200 bg-[#f6f2e9] px-3 py-2.5 text-sm text-[#0f1f3d] outline-none focus:border-[#9a7b3c] disabled:opacity-60';
const statuses: { value: ProductStatus; label: string }[] = [
  { value: 'DRAFT', label: 'Bản nháp' },
  { value: 'ACTIVE', label: 'Đang bán' },
  { value: 'INACTIVE', label: 'Tạm ẩn' },
  { value: 'OUT_OF_STOCK', label: 'Hết hàng' },
];

type Props = {
  form: ProductFormValues;
  patch: (value: Partial<ProductFormValues>) => void;
  isEdit: boolean;
  hasExistingWarranty: boolean;
};

export default function ProductSidebar({ form, patch, isEdit, hasExistingWarranty }: Props) {
  const box = 'rounded-xl border border-stone-200 bg-white p-5';
  const cannotRemoveWarranty = isEdit && hasExistingWarranty;
  const overview = [
    { label: 'Phiên bản', value: form.variants.length, icon: Layers3 },
    { label: 'Đang kinh doanh', value: form.variants.filter(v => v.status === 'ACTIVE').length, icon: CheckCircle2 },
    { label: 'Hình ảnh', value: form.images.length, icon: ImageIcon },
    { label: 'Danh mục', value: form.categoryIds.length, icon: Tags },
    {
      label: 'Thông số kỹ thuật',
      value: form.specifications?.filter(s => s.name?.trim() && (s.valueText?.trim() || s.valueNumber != null)).length ?? 0,
      icon: ListChecks,
    },
  ];

  return <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
    <section className={box}>
      <h3 className="mb-4 text-xs font-semibold uppercase text-[#9a7b3c]">Trạng thái sản phẩm</h3>
      <select className={input} value={form.status ?? 'DRAFT'} onChange={e => patch({ status: e.target.value as ProductStatus })}>
        {statuses.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
      </select>
    </section>
    <section className={box}>
      <h3 className="mb-4 text-xs font-semibold uppercase text-[#9a7b3c]">Chính sách bảo hành</h3>
      <label className="mb-4 flex items-center gap-2 text-xs">
        <input type="checkbox" checked={!!form.warranty} disabled={cannotRemoveWarranty}
          onChange={e => patch({ warranty: e.target.checked ? { duration: 12, unit: 'MONTH', description: '' } : null })} />
        Có bảo hành
      </label>
      {cannotRemoveWarranty && <p className="mb-4 text-xs text-stone-500">Chính sách bảo hành của sản phẩm</p>}
      {form.warranty && <div className="space-y-4">
        <label className="block space-y-1 text-xs">Thời hạn
          <input type="number" min={1} step={1} className={input} value={form.warranty.duration}
            onChange={e => patch({ warranty: { ...form.warranty!, duration: Number(e.target.value) } })} />
        </label>
        <label className="block space-y-1 text-xs">Đơn vị
          <select className={input} value={form.warranty.unit}
            onChange={e => patch({ warranty: { ...form.warranty!, unit: e.target.value as WarrantyUnit } })}>
            <option value="MONTH">Tháng</option><option value="YEAR">Năm</option>
          </select>
        </label>
        <label className="block space-y-1 text-xs">Chi tiết
          <textarea rows={3} className={input} value={form.warranty.description ?? ''}
            onChange={e => patch({ warranty: { ...form.warranty!, description: e.target.value } })} />
        </label>
      </div>}
    </section>
    <section className="overflow-hidden rounded-xl border border-stone-200 bg-white shadow-sm">
      <div className="flex items-center justify-between gap-3 bg-[#0f1f3d] px-5 py-4">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-white/60">Sản phẩm</p>
          <h3 className="mt-1 font-display text-base font-semibold text-white">Tổng quan</h3>
        </div>
        <span className="rounded-full border border-white/15 bg-white/10 px-2.5 py-1 text-[10px] font-medium text-white/80">
          Cập nhật trực tiếp
        </span>
      </div>
      <div className="grid grid-cols-2 gap-3 p-4">
        {overview.map(({ label, value, icon: Icon }, index) => (
          <div
            key={label}
            className={`rounded-lg border border-stone-100 bg-[#faf9f6] p-3 ${index === overview.length - 1 ? 'col-span-2' : ''}`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] leading-4 text-stone-500">{label}</span>
              <Icon size={15} strokeWidth={1.8} className="shrink-0 text-[#9a7b3c]" aria-hidden="true" />
            </div>
            <p className="mt-2 font-display text-2xl font-semibold leading-none tabular-nums text-[#0f1f3d]">
              {value}
            </p>
          </div>
        ))}
      </div>
    </section>
  </aside>;
}
