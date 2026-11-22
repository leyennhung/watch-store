'use client';

import { useRef } from 'react';
import type { AdminAttribute, AdminProductImageUpdateRequest, AdminProductVariantUpdateRequest } from '@/features/products/types/product-admin.type';

type Props = {
  images: AdminProductImageUpdateRequest[];
  variants: AdminProductVariantUpdateRequest[];
  attributes: AdminAttribute[];
  uploading: boolean;
  busy: boolean;
  onUpload: (files: FileList | null) => Promise<void>;
  onUpdate: (index: number, patch: Partial<AdminProductImageUpdateRequest>) => void;
  onRemove: (index: number) => void;
  onSetMain: (index: number) => void;
};

export default function ProductImagesSection({ images, variants, attributes, uploading, busy, onUpload, onUpdate, onRemove, onSetMain }: Props) {
  const fileRef = useRef<HTMLInputElement>(null);
  const variantLabel = (v: AdminProductVariantUpdateRequest) =>
    v.attributes.map(item => attributes.find(a => a.id === item.attributeId)?.values.find(x => x.id === item.attributeValueId)?.value
      ?? `${item.attributeId}:${item.attributeValueId}`).join(' / ');

  return <section className="rounded-xl border border-stone-200 bg-white p-5 md:p-6">
    <h2 className="font-display text-xl text-[#0f1f3d]">4. Hình ảnh sản phẩm</h2>
    <p className="mt-1 text-xs text-stone-500">Ảnh đã lưu giữ nguyên ID khi cập nhật. Ảnh mới được tải lên Cloudinary.</p>
    <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp,image/gif" multiple hidden
      onChange={e => { void onUpload(e.target.files); e.target.value = ''; }} />
    <div className="mt-5 grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-5">
      {images.map((img, i) => <div key={img.id != null ? `saved-${img.id}` : `new-${img.publicId ?? img.url}-${i}`}>
        <div className="relative aspect-square overflow-hidden rounded-xl border border-stone-200 bg-[#f6f2e9]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={img.url} alt={`Ảnh ${i + 1}`} className="h-full w-full object-contain" />
          <button type="button" title="Xóa ảnh" onClick={() => onRemove(i)} disabled={busy || uploading}
            className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-red-600 text-white disabled:opacity-50">×</button>
          {img.type === 'MAIN' && <span className="absolute bottom-2 left-2 rounded bg-[#0f1f3d] px-2 py-1 text-[10px] text-white">Ảnh chính</span>}
        </div>
        <div className="mt-2 space-y-2">
          <button type="button" disabled={busy || uploading} onClick={() => onSetMain(i)}
            className={`w-full rounded-lg border px-2 py-2 text-xs disabled:opacity-50 ${img.type === 'MAIN' ? 'border-[#9a7b3c] bg-[#f6f2e9] text-[#9a7b3c]' : 'border-stone-200 text-stone-500'}`}>
            {img.type === 'MAIN' ? '★ Ảnh chính' : '☆ Chọn ảnh chính'}
          </button>
          <select className="w-full rounded-md border border-stone-200 bg-[#f6f2e9] px-2 py-1.5 text-xs"
            value={img.variantIndex ?? ''} disabled={busy || uploading}
            onChange={e => onUpdate(i, { variantIndex: e.target.value === '' ? null : Number(e.target.value) })}>
            <option value="">Ảnh chung</option>
            {variants.map((v, j) => <option key={v.id != null ? `saved-${v.id}` : v.combinationKey} value={j}>
              {v.sku ? `${v.sku} - ${variantLabel(v)}` : variantLabel(v) || `PB ${j + 1}`}
              {v.status === 'INACTIVE' ? ' (Tạm ẩn)' : ''}
            </option>)}
          </select>
        </div>
      </div>)}
      <button type="button" disabled={uploading || busy} onClick={() => fileRef.current?.click()}
        className="flex aspect-square flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-stone-300 bg-[#f6f2e9] text-stone-500 hover:border-[#9a7b3c] disabled:opacity-50">
        {uploading ? <><span className="h-7 w-7 animate-spin rounded-full border-2 border-stone-300 border-t-[#9a7b3c]" /><span className="text-xs">Đang tải...</span></> : <><span className="text-4xl font-light">+</span><span className="text-xs">Thêm ảnh</span></>}
      </button>
    </div>
    <p className="mt-4 text-xs text-stone-500">Đã tải lên {images.length} ảnh. Có thể chọn nhiều ảnh cùng lúc.</p>
  </section>;
}
