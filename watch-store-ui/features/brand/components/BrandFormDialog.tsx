
'use client';

import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from 'react';

import { brandService } from '../services/brand.service';

import type {
  Brand,
  BrandRequest,
  BrandStatus,
} from '../types/brand.type';

type Props = {
  open: boolean;
  brand: Brand | null;
  busy: boolean;
  onClose: () => void;
  onSave: (payload: BrandRequest) => Promise<void>;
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

export default function BrandFormDialog(props: Props) {
  if (!props.open) return null;

  return (
    <BrandFormContent
      key={props.brand?.id ?? 'create'}
      {...props}
    />
  );
}

function BrandFormContent({
  brand,
  busy,
  onClose,
  onSave,
}: Props) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const uploadVersionRef = useRef(0);

  const [name, setName] = useState(brand?.name ?? '');
  const [slug, setSlug] = useState(brand?.slug ?? '');
  const [country, setCountry] = useState(brand?.country ?? '');
  const [description, setDescription] = useState(
    brand?.description ?? ''
  );
  const [logo, setLogo] = useState(brand?.logo ?? '');
  const [publicId, setPublicId] = useState(
    brand?.publicId ?? ''
  );
  const [status, setStatus] = useState<BrandStatus>(
    brand?.status ?? 'ACTIVE'
  );

  const [slugTouched, setSlugTouched] = useState(
    brand !== null
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [banner, setBanner] = useState('');
  const [uploading, setUploading] = useState(false);

  const disabled = busy || uploading;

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

  function validate() {
    const next: Record<string, string> = {};

    if (!name.trim()) {
      next.name = 'Vui lòng nhập tên thương hiệu.';
    } else if (name.trim().length > 100) {
      next.name = 'Tên thương hiệu tối đa 100 ký tự.';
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
      <p role="alert" className="mt-1 text-[11px] text-red-600">
        {errors[key]}
      </p>
    ) : null;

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
      const result = await brandService.uploadImage(file);

      if (version !== uploadVersionRef.current) return;

      if (!result.url || !result.publicId) {
        throw new Error(
          'Upload thành công nhưng thiếu thông tin logo.'
        );
      }

      setLogo(result.url);
      setPublicId(result.publicId);
    } catch (error) {
      if (version !== uploadVersionRef.current) return;

      setBanner(
        error instanceof Error
          ? error.message
          : 'Không thể tải logo lên.'
      );
    } finally {
      if (version === uploadVersionRef.current) {
        setUploading(false);
      }
    }
  }

  function handleRemoveImage() {
    if (disabled) return;

    uploadVersionRef.current += 1;

    setLogo('');
    setPublicId('');
    setBanner('');

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (disabled) return;

    setBanner('');

    const nextErrors = validate();
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) return;

    const payload: BrandRequest = {
      name: name.trim(),
      slug: slug.trim(),
      country: country.trim() || null,
      description: description.trim() || null,
      logo: logo || null,
      publicId: publicId || null,
      status,
    };

    try {
      await onSave(payload);
    } catch (error) {
      setBanner(
        error instanceof Error
          ? error.message
          : 'Không thể lưu thương hiệu.'
      );
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="brand-form-title"
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4"
    >
      <form
        onSubmit={handleSubmit}
        noValidate
        className="my-8 max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4">
          <h2
            id="brand-form-title"
            className="font-display text-2xl text-[#0f1f3d]"
          >
            {brand
              ? `Chỉnh Sửa: ${brand.name}`
              : 'Thêm Thương Hiệu Mới'}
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

        {banner && (
          <p
            role="alert"
            className="mt-3 rounded bg-red-50 px-3 py-2 text-xs text-red-700"
          >
            {banner}
          </p>
        )}

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="brand-name" className={lab}>
              Tên thương hiệu *
            </label>

            <input
              id="brand-name"
              autoFocus
              value={name}
              maxLength={100}
              disabled={disabled}
              aria-invalid={!!errors.name}
              placeholder="Ví dụ: Omega"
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

          <div>
            <label htmlFor="brand-slug" className={lab}>
              Đường dẫn (slug) *
            </label>

            <input
              id="brand-slug"
              value={slug}
              maxLength={120}
              disabled={disabled}
              aria-invalid={!!errors.slug}
              placeholder="omega"
              className={inp}
              onChange={e => {
                setSlugTouched(true);
                setSlug(e.target.value);
              }}
            />

            {err('slug')}
          </div>

          <div>
            <label htmlFor="brand-country" className={lab}>
              Quốc gia
            </label>

            <input
              id="brand-country"
              value={country}
              disabled={disabled}
              placeholder="Ví dụ: Thụy Sĩ"
              className={inp}
              onChange={e => setCountry(e.target.value)}
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="brand-description" className={lab}>
              Mô tả
            </label>

            <textarea
              id="brand-description"
              rows={3}
              value={description}
              disabled={disabled}
              className={inp}
              placeholder="Giới thiệu ngắn về thương hiệu"
              onChange={e => setDescription(e.target.value)}
            />
          </div>

          <div className="sm:col-span-2">
            <label className={lab}>Logo thương hiệu</label>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleImageChange}
              disabled={disabled}
              className="hidden"
              aria-label="Chọn logo thương hiệu"
            />

            <div className="flex flex-wrap items-start gap-3">
              {logo && (
                <div className="relative h-28 w-28 overflow-hidden rounded border border-stone-200 bg-[#f6f2e9]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={logo}
                    alt={`Logo ${name || 'thương hiệu'}`}
                    className="h-full w-full object-contain p-2"
                  />

                  {!disabled && (
                    <button
                      type="button"
                      onClick={handleRemoveImage}
                      aria-label="Xóa logo"
                      title="Xóa logo"
                      className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-black/70 text-sm text-white hover:bg-red-600"
                    >
                      ×
                    </button>
                  )}
                </div>
              )}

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
                      Đang tải logo...
                    </span>
                  </>
                ) : (
                  <>
                    <span className="text-3xl font-light leading-none">
                      +
                    </span>
                    <span className="text-[11px]">
                      {logo ? 'Đổi logo' : 'Thêm logo'}
                    </span>
                  </>
                )}
              </button>
            </div>

            <p className="mt-2 text-[11px] text-stone-400">
              JPG, PNG hoặc WebP. Dung lượng tối đa 5MB.
            </p>
          </div>

          <div>
            <label htmlFor="brand-status" className={lab}>
              Trạng thái
            </label>

            <select
              id="brand-status"
              value={status}
              disabled={disabled}
              className={inp}
              onChange={e =>
                setStatus(e.target.value as BrandStatus)
              }
            >
              <option value="ACTIVE">Đang hiển thị</option>
              <option value="INACTIVE">Tạm ẩn</option>
            </select>
          </div>
        </div>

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
            disabled={disabled}
            className="rounded bg-[#0f1f3d] px-5 py-2.5 text-white disabled:opacity-60"
          >
            {uploading
              ? 'Đang tải logo…'
              : busy
                ? 'Đang lưu…'
                : brand
                  ? 'Lưu thay đổi'
                  : 'Thêm thương hiệu'}
          </button>
        </div>
      </form>
    </div>
  );
}
