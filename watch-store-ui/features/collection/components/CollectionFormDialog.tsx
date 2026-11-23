
'use client';

import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from 'react';

import { collectionService } from '../services/collection.service';

import type {
  AdminCollection,
  AdminCollectionRequest,
  CollectionStatus,
} from '../types/collection.type';

export type BrandOption = {
  id: number;
  name: string;
};

type Props = {
  open: boolean;
  collection: AdminCollection | null;
  brands: BrandOption[];
  busy: boolean;
  onClose: () => void;
  onSave: (payload: AdminCollectionRequest) => Promise<boolean>;
};

const inp =
  'w-full rounded bg-[#f6f2e9] px-3 py-2.5 text-sm outline-none placeholder:text-stone-400 focus:ring-1 focus:ring-[#9a7b3c] aria-[invalid=true]:ring-1 aria-[invalid=true]:ring-red-500 disabled:opacity-60';

const lab =
  'mb-1.5 block text-[10px] font-semibold uppercase tracking-wider text-stone-600';

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

const ALLOWED_IMAGE_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
];

function slugify(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export default function CollectionFormDialog(props: Props) {
  if (!props.open) return null;

  return (
    <CollectionFormContent
      key={props.collection?.id ?? 'create'}
      {...props}
    />
  );
}

function CollectionFormContent({
  collection,
  brands,
  busy,
  onClose,
  onSave,
}: Props) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const uploadVersionRef = useRef(0);

  // FORM STATE
  const [brandId, setBrandId] = useState(
    collection ? String(collection.brandId) : ''
  );

  const [name, setName] = useState(collection?.name ?? '');
  const [slug, setSlug] = useState(collection?.slug ?? '');

  const [description, setDescription] = useState(
    collection?.description ?? ''
  );

  const [image, setImage] = useState(collection?.image ?? '');

  const [publicId, setPublicId] = useState(
    collection?.publicId ?? ''
  );

  const [status, setStatus] = useState<CollectionStatus>(
    collection?.status ?? 'ACTIVE'
  );

  const [slugTouched, setSlugTouched] = useState(
    collection !== null
  );

  // VALIDATION
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [banner, setBanner] = useState('');

  // UPLOAD
  const [uploading, setUploading] = useState(false);

  const disabled = busy || uploading;

  // CLOSE WITH ESCAPE
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !disabled) {
        onClose();
      }
    };

    window.addEventListener('keydown', handleEscape);

    return () => {
      window.removeEventListener('keydown', handleEscape);
    };
  }, [disabled, onClose]);

  // VALIDATE FORM
  function validate() {
    const next: Record<string, string> = {};

    if (!brandId) {
      next.brandId = 'Vui lòng chọn thương hiệu.';
    } else if (
      !brands.some(brand => brand.id === Number(brandId))
    ) {
      next.brandId = 'Thương hiệu không hợp lệ.';
    }

    if (!name.trim()) {
      next.name = 'Vui lòng nhập tên bộ sưu tập.';
    } else if (name.trim().length > 100) {
      next.name = 'Tên bộ sưu tập tối đa 100 ký tự.';
    }

    if (!slug.trim()) {
      next.slug = 'Vui lòng nhập slug.';
    } else if (
      !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug.trim())
    ) {
      next.slug =
        'Slug chỉ chứa chữ thường, số và dấu gạch ngang.';
    } else if (slug.trim().length > 120) {
      next.slug = 'Slug tối đa 120 ký tự.';
    }

    return next;
  }

  const err = (key: string) =>
    errors[key] ? (
      <p
        role="alert"
        className="mt-1 text-[11px] text-red-600"
      >
        {errors[key]}
      </p>
    ) : null;

  // UPLOAD IMAGE
  async function handleImageChange(
    e: ChangeEvent<HTMLInputElement>
  ) {
    const file = e.target.files?.[0];

    if (!file || disabled) return;

    e.target.value = '';

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setBanner('Chỉ hỗ trợ ảnh JPG, PNG hoặc WebP.');
      return;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      setBanner('Dung lượng ảnh không được vượt quá 5MB.');
      return;
    }

    const version = ++uploadVersionRef.current;

    setUploading(true);
    setBanner('');

    try {
      const result = await collectionService.uploadImage(file);

      if (version !== uploadVersionRef.current) return;

      if (!result.url || !result.publicId) {
        throw new Error(
          'Upload thành công nhưng thiếu thông tin ảnh.'
        );
      }

      setImage(result.url);
      setPublicId(result.publicId);
    } catch (error) {
      if (version !== uploadVersionRef.current) return;

      setBanner(
        error instanceof Error
          ? error.message
          : 'Không thể tải ảnh lên. Vui lòng thử lại.'
      );
    } finally {
      if (version === uploadVersionRef.current) {
        setUploading(false);
      }
    }
  }

  // REMOVE IMAGE
  function handleRemoveImage() {
    if (disabled) return;

    uploadVersionRef.current += 1;

    setImage('');
    setPublicId('');
    setBanner('');

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }

  // SUBMIT
  async function handleSubmit(
    e: FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();

    if (disabled) return;

    setBanner('');

    const nextErrors = validate();
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) return;

    const payload: AdminCollectionRequest = {
      brandId: Number(brandId),
      name: name.trim(),
      slug: slug.trim(),
      description: description.trim() || null,
      image: image || null,
      publicId: publicId || null,
      status,
    };

    try {
      const success = await onSave(payload);

      if (!success) {
        setBanner(
          'Không thể lưu bộ sưu tập. Vui lòng kiểm tra và thử lại.'
        );
      }
    } catch (error) {
      setBanner(
        error instanceof Error
          ? error.message
          : 'Không thể lưu bộ sưu tập.'
      );
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="collection-form-title"
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4"
    >
      <form
        onSubmit={handleSubmit}
        noValidate
        className="my-8 max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"
      >
        {/* HEADER */}
        <div className="flex items-start justify-between gap-4">
          <h2
            id="collection-form-title"
            className="font-display text-2xl text-[#0f1f3d]"
          >
            {collection
              ? `Chỉnh Sửa: ${collection.name}`
              : 'Thêm Bộ Sưu Tập Mới'}
          </h2>

          <button
            type="button"
            onClick={onClose}
            disabled={disabled}
            aria-label="Đóng"
            className="text-stone-400 hover:text-stone-700 disabled:opacity-40"
          >
            ✕
          </button>
        </div>

        {/* ERROR BANNER */}
        {banner && (
          <p
            role="alert"
            className="mt-3 rounded bg-red-50 px-3 py-2 text-xs text-red-700"
          >
            {banner}
          </p>
        )}

        {/* FORM FIELDS */}
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {/* NAME */}
          <div className="sm:col-span-2">
            <label htmlFor="collection-name" className={lab}>
              Tên bộ sưu tập *
            </label>

            <input
              id="collection-name"
              autoFocus
              value={name}
              disabled={disabled}
              maxLength={100}
              aria-invalid={!!errors.name}
              placeholder="Ví dụ: Seamaster"
              className={inp}
              onChange={e => {
                const value = e.target.value;

                setName(value);

                if (!slugTouched) {
                  setSlug(slugify(value));
                }
              }}
            />

            {err('name')}
          </div>

          {/* SLUG */}
          <div>
            <label htmlFor="collection-slug" className={lab}>
              Đường dẫn (slug) *
            </label>

            <input
              id="collection-slug"
              value={slug}
              disabled={disabled}
              maxLength={120}
              aria-invalid={!!errors.slug}
              placeholder="seamaster"
              className={inp}
              onChange={e => {
                setSlugTouched(true);
                setSlug(e.target.value);
              }}
            />

            {err('slug')}
          </div>

          {/* BRAND */}
          <div>
            <label htmlFor="collection-brand" className={lab}>
              Thương hiệu *
            </label>

            <select
              id="collection-brand"
              value={brandId}
              disabled={disabled}
              aria-invalid={!!errors.brandId}
              className={inp}
              onChange={e => setBrandId(e.target.value)}
            >
              <option value="">— Chọn thương hiệu —</option>

              {brands.map(brand => (
                <option key={brand.id} value={brand.id}>
                  {brand.name}
                </option>
              ))}
            </select>

            {err('brandId')}
          </div>

          {/* DESCRIPTION */}
          <div className="sm:col-span-2">
            <label
              htmlFor="collection-description"
              className={lab}
            >
              Mô tả
            </label>

            <textarea
              id="collection-description"
              rows={3}
              value={description}
              disabled={disabled}
              className={inp}
              placeholder="Mô tả ngắn hiển thị trên trang bộ sưu tập"
              onChange={e => setDescription(e.target.value)}
            />
          </div>

          {/* IMAGE */}
          <div className="sm:col-span-2">
            <label className={lab}>
              Ảnh bộ sưu tập
            </label>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleImageChange}
              disabled={disabled}
              className="hidden"
              aria-label="Chọn ảnh bộ sưu tập"
            />

            <div className="flex flex-wrap items-start gap-3">
              {/* IMAGE PREVIEW */}
              {image && (
                <div className="group relative h-28 w-28 overflow-hidden rounded border border-stone-200 bg-[#f6f2e9]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={image}
                    alt="Ảnh bộ sưu tập"
                    className="h-full w-full object-cover"
                  />

                  {!disabled && (
                    <button
                      type="button"
                      onClick={handleRemoveImage}
                      aria-label="Xóa ảnh khỏi bộ sưu tập"
                      title="Xóa ảnh"
                      className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-black/70 text-sm text-white hover:bg-red-600"
                    >
                      ×
                    </button>
                  )}
                </div>
              )}

              {/* UPLOAD BOX */}
              <button
                type="button"
                disabled={disabled}
                onClick={() => fileInputRef.current?.click()}
                className="flex h-28 w-28 flex-col items-center justify-center gap-2 rounded border-2 border-dashed border-stone-300 bg-[#f6f2e9] text-stone-500 transition hover:border-[#9a7b3c] hover:text-[#9a7b3c] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {uploading ? (
                  <>
                    <span className="h-6 w-6 animate-spin rounded-full border-2 border-stone-300 border-t-[#9a7b3c]" />
                    <span className="text-[11px]">
                      Đang tải ảnh...
                    </span>
                  </>
                ) : (
                  <>
                    <span className="text-3xl font-light leading-none">
                      +
                    </span>
                    <span className="text-[11px]">
                      {image ? 'Đổi ảnh' : 'Thêm ảnh'}
                    </span>
                  </>
                )}
              </button>
            </div>

            <p className="mt-2 text-[11px] text-stone-400">
              JPG, PNG hoặc WebP. Dung lượng tối đa 5MB.
            </p>
          </div>

          {/* STATUS */}
          <div>
            <label
              htmlFor="collection-status"
              className={lab}
            >
              Trạng thái
            </label>

            <select
              id="collection-status"
              value={status}
              disabled={disabled}
              className={inp}
              onChange={e =>
                setStatus(
                  e.target.value as CollectionStatus
                )
              }
            >
              <option value="ACTIVE">Đang hiển thị</option>
              <option value="INACTIVE">Tạm ẩn</option>
            </select>
          </div>
        </div>

        {/* ACTIONS */}
        <div className="mt-6 flex justify-end gap-2 text-[11px] font-semibold uppercase tracking-wider">
          <button
            type="button"
            onClick={onClose}
            disabled={disabled}
            className="rounded border border-stone-300 px-4 py-2.5 disabled:opacity-50"
          >
            Hủy
          </button>

          <button
            type="submit"
            disabled={disabled || brands.length === 0}
            className="rounded bg-[#0f1f3d] px-5 py-2.5 text-white disabled:opacity-60"
          >
            {uploading
              ? 'Đang tải ảnh…'
              : busy
                ? 'Đang lưu…'
                : collection
                  ? 'Lưu thay đổi'
                  : 'Thêm bộ sưu tập'}
          </button>
        </div>
      </form>
    </div>
  );
}
