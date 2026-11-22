import type { ProductStatus, WarrantyUnit } from '@/features/products/types/product.type';
import type { ProductFormValues } from '@/features/products/types/product-admin.type';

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
    <section className={box}>
      <h3 className="mb-3 text-xs font-semibold uppercase text-[#9a7b3c]">Tổng quan</h3>
      <div className="space-y-2 text-xs text-stone-600">
        <p>Phiên bản: {form.variants.length}</p>
        <p>Đang bán: {form.variants.filter(v => v.status === 'ACTIVE').length}</p>
        <p>Hình ảnh: {form.images.length}</p>
        <p>Danh mục: {form.categoryIds.length}</p>
        <p>Thông số: {form.specifications?.filter(s => s.name?.trim() && (s.valueText?.trim() || s.valueNumber != null)).length ?? 0}</p>
      </div>
    </section>
  </aside>;
}
