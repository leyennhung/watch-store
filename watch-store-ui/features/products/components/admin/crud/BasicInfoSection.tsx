import type { Gender } from '@/features/products/types/product.type';
import type { ProductFormValues } from '@/features/products/types/product-admin.type';
import { Brand } from '@/features/brand/types/brand.type';
import { AdminMovement } from '@/features/movement/types/movement.type';
import { AdminCategory } from '@/features/categories/types/category.type';
import { AdminCollection } from '@/features/collection/types/collection.type';

const input = 'w-full rounded-lg border border-stone-200 bg-[#f6f2e9] px-3 py-2.5 text-sm text-[#0f1f3d] outline-none focus:border-[#9a7b3c] disabled:opacity-60';
const Field = ({ label, children }: { label: string; children: React.ReactNode }) =>
  <label className="block space-y-1.5"><span className="block text-[11px] font-semibold uppercase text-stone-600">{label}</span>{children}</label>;

type Props = {
  form: ProductFormValues;
  brands: Brand[];
  categories: AdminCategory[];
  collections: AdminCollection[];
  movements: AdminMovement[];
  loading: boolean;
  patch: (value: Partial<ProductFormValues>) => void;
  onNameChange: (name: string) => void;
  onSlugChange: (slug: string) => void;
  onToggleCategory: (id: number) => void;
};

export default function BasicInfoSection({ form, brands, categories, collections, movements, loading, patch, onNameChange, onSlugChange, onToggleCategory }: Props) {
  const availableBrands = brands.filter(b => b.status === 'ACTIVE' || b.id === form.brandId);
  const availableCategories = categories.filter(c => c.status === 'ACTIVE' || form.categoryIds.includes(c.id));
  const availableCollections = collections.filter(c =>
    c.brandId === form.brandId && (c.status === 'ACTIVE' || c.id === form.collectionId),
  );

  return <section className="rounded-xl border border-stone-200 bg-white p-5 md:p-6">
    <h2 className="mb-5 font-display text-xl text-[#0f1f3d]">1. Thông tin cơ bản</h2>
    <div className="grid gap-4 sm:grid-cols-2">
      <div className="sm:col-span-2"><Field label="Tên sản phẩm *"><input className={input} maxLength={150} value={form.name} placeholder="Đồng hồ Casio MTP..." onChange={e => onNameChange(e.target.value)} /></Field></div>
      <Field label="Slug *"><input className={input} maxLength={180} value={form.slug} onChange={e => onSlugChange(e.target.value)} /></Field>
      <Field label="Đối tượng">
        <select className={input} value={form.gender ?? ''} onChange={e => patch({ gender: (e.target.value || null) as Gender | null })}>
          <option value="">Chưa chọn</option><option value="MEN">Nam</option><option value="WOMEN">Nữ</option><option value="UNISEX">Unisex</option>
        </select>
      </Field>
      <Field label="Thương hiệu *">
        <select className={input} value={form.brandId || ''} disabled={loading}
          onChange={e => patch({ brandId: Number(e.target.value), collectionId: null })}>
          <option value="">Chọn thương hiệu</option>
          {availableBrands.map(b => <option key={b.id} value={b.id} disabled={b.status !== 'ACTIVE' && b.id !== form.brandId}>
            {b.name}{b.status !== 'ACTIVE' ? ' (Ngừng hoạt động)' : ''}
          </option>)}
        </select>
      </Field>
      <Field label="Bộ sưu tập">
        <select className={input} value={form.collectionId ?? ''} disabled={loading || !form.brandId}
          onChange={e => patch({ collectionId: e.target.value ? Number(e.target.value) : null })}>
          <option value="">Không chọn</option>
          {availableCollections.map(c => <option key={c.id} value={c.id} disabled={c.status !== 'ACTIVE' && c.id !== form.collectionId}>
            {c.name}{c.status !== 'ACTIVE' ? ' (Ngừng hoạt động)' : ''}
          </option>)}
        </select>
      </Field>
      <Field label="Bộ máy">
        <select className={input} value={form.movementId ?? ''} disabled={loading || !movements.length}
          onChange={e => patch({ movementId: e.target.value ? Number(e.target.value) : null })}>
          <option value="">Không chọn</option>
          {movements.map(m => <option key={m.id} value={m.id}>{m.name} ({m.type})</option>)}
        </select>
      </Field>
      <div className="sm:col-span-2">
        <p className="mb-2 text-[11px] font-semibold uppercase text-stone-600">Danh mục *</p>
        <div className="flex flex-wrap gap-2">
          {availableCategories.map(c => {
            const selected = form.categoryIds.includes(c.id);
            const inactive = c.status !== 'ACTIVE';
            return <button key={c.id} type="button" disabled={inactive && !selected}
              onClick={() => onToggleCategory(c.id)}
              title={inactive ? 'Danh mục ngừng hoạt động' : undefined}
              className={`rounded-full border px-3 py-1.5 text-xs disabled:cursor-not-allowed disabled:opacity-50 ${selected ? 'border-[#0f1f3d] bg-[#0f1f3d] text-white' : 'border-stone-300 text-stone-600'}`}>
              {c.name}{inactive ? ' (Ngừng hoạt động)' : ''}
            </button>;
          })}
          {!loading && !availableCategories.length && <span className="text-xs text-stone-500">Chưa có danh mục.</span>}
        </div>
      </div>
      <div className="sm:col-span-2"><Field label="Mô tả ngắn"><textarea rows={2} className={input} value={form.shortDescription ?? ''} onChange={e => patch({ shortDescription: e.target.value })} /></Field></div>
      <div className="sm:col-span-2"><Field label="Mô tả chi tiết"><textarea rows={5} className={input} value={form.description ?? ''} onChange={e => patch({ description: e.target.value })} /></Field></div>
    </div>
  </section>;
}
