'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { categoryService } from '@/features/categories/services/category.service';
import type { AdminCategory, AdminCategoryRequest, CategoryStatus,} from '@/features/categories/types/category.type';

type Props = {
  mode: 'create' | 'edit';
  category?: AdminCategory;
  all: AdminCategory[];
  onClose: () => void;
  onSaved: (msg: string) => void;
};
const inp ='w-full rounded bg-[#f6f2e9] px-3 py-2.5 text-sm outline-none placeholder:text-stone-400 focus:ring-1 focus:ring-[#9a7b3c] aria-[invalid=true]:ring-1 aria-[invalid=true]:ring-red-500';
const lab ='mb-1.5 block text-[10px] font-semibold uppercase tracking-wider text-stone-600';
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

export default function CategoryFormDialog({
  mode,
  category,
  all,
  onClose,
  onSaved,
}: Props) {
  const [v, setV] = useState<AdminCategoryRequest>({
    name: category?.name ?? '',
    slug: category?.slug ?? '',
    description: category?.description ?? '',
    status: category?.status ?? 'ACTIVE',
    parentId: category?.parentId ?? null,
  });

  const [slugTouched, setSlugTouched] = useState(mode === 'edit');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [banner, setBanner] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !busy) onClose();
    };

    window.addEventListener('keydown', handleEscape);

    return () => {
      window.removeEventListener('keydown', handleEscape);
    };
  }, [busy, onClose]);

  const selfId = category?.id;

  const hasKids =
    selfId !== undefined &&
    all.some(c => c.parentId === selfId);

  const parents = all.filter(
    c => c.parentId === null && c.id !== selfId
  );

  const patch = (data: Partial<AdminCategoryRequest>) => {
    setV(prev => ({ ...prev, ...data }));
  };

  function validate() {
    const next: Record<string, string> = {};

    if (!v.name.trim()) {
      next.name = 'Vui lòng nhập tên danh mục.';
    }

    if (!v.slug.trim()) {
      next.slug = 'Vui lòng nhập slug.';
    } else if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(v.slug)) {
      next.slug = 'Slug chỉ chứa chữ thường, số và dấu gạch ngang.';
    }

    if (
      all.some(
        c => c.id !== selfId &&
          c.slug.toLowerCase() === v.slug.toLowerCase()
      )
    ) {
      next.slug = 'Slug đã tồn tại.';
    }

    if (v.parentId !== null) {
      if (v.parentId === selfId) {
        next.parentId = 'Không thể chọn chính danh mục này.';
      } else if (!parents.some(c => c.id === v.parentId)) {
        next.parentId = 'Danh mục cha không hợp lệ.';
      }
    }

    return next;
  }

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;

    setBanner('');

    const nextErrors = validate();
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length) return;

    setBusy(true);

    try {
      const payload: AdminCategoryRequest = {
        name: v.name.trim(),
        slug: v.slug.trim(),
        description: v.description?.trim() || null,
        status: v.status,
        parentId: v.parentId,
      };

      if (mode === 'create') {
        await categoryService.createCategory(payload);
      } else {
        if (selfId === undefined) {
          throw new Error('Không tìm thấy danh mục cần sửa.');
        }

        await categoryService.updateCategory(selfId, payload);
      }

      onSaved(
        mode === 'create'
          ? `Đã thêm danh mục “${payload.name}”.`
          : `Đã lưu danh mục “${payload.name}”.`
      );
    } catch (error) {
      setBanner(
        error instanceof Error
          ? error.message
          : 'Không thể lưu danh mục.'
      );
    } finally {
      setBusy(false);
    }
  }

  const err = (key: string) =>
    errors[key] ? (
      <p role="alert" className="mt-1 text-[11px] text-red-600">
        {errors[key]}
      </p>
    ) : null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="cat-title"
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4"
    >
      <form
        onSubmit={submit}
        noValidate
        className="my-8 w-full max-w-xl rounded-2xl bg-white p-6 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4">
          <h2
            id="cat-title"
            className="font-display text-2xl text-[#0f1f3d]"
          >
            {mode === 'create'
              ? 'Thêm Danh Mục Mới'
              : `Chỉnh Sửa: ${category?.name}`}
          </h2>

          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            aria-label="Đóng"
            className="text-stone-400 hover:text-stone-700"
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
            <label htmlFor="c-name" className={lab}>
              Tên danh mục *
            </label>

            <input
              id="c-name"
              autoFocus
              value={v.name}
              aria-invalid={!!errors.name}
              placeholder="Đồng hồ cơ lộ máy (Skeleton)"
              className={inp}
              onChange={e => {
                const name = e.target.value;

                patch({
                  name,
                  ...(!slugTouched
                    ? { slug: slugify(name) }
                    : {}),
                });
              }}
            />

            {err('name')}
          </div>

          <div>
            <label htmlFor="c-slug" className={lab}>
              Đường dẫn (slug) *
            </label>

            <input
              id="c-slug"
              value={v.slug}
              aria-invalid={!!errors.slug}
              className={inp}
              onChange={e => {
                setSlugTouched(true);
                patch({ slug: e.target.value });
              }}
            />

            {err('slug')}
          </div>

          <div>
            <label htmlFor="c-parent" className={lab}>
              Danh mục cha
            </label>

            <select
              id="c-parent"
              value={v.parentId ?? ''}
              disabled={hasKids}
              aria-invalid={!!errors.parentId}
              className={inp}
              onChange={e =>
                patch({
                  parentId: e.target.value
                    ? Number(e.target.value)
                    : null,
                })
              }
            >
              <option value="">— Danh mục chính —</option>

              {parents.map(p => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>

            {hasKids && (
              <p className="mt-1 text-[11px] text-stone-500">
                Danh mục đang có danh mục con nên luôn là danh mục chính.
              </p>
            )}

            {err('parentId')}
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="c-desc" className={lab}>
              Mô tả
            </label>

            <textarea
              id="c-desc"
              rows={3}
              value={v.description ?? ''}
              onChange={e =>
                patch({ description: e.target.value })
              }
              className={inp}
              placeholder="Mô tả ngắn hiển thị trên trang danh mục"
            />
          </div>

          <div>
            <label htmlFor="c-status" className={lab}>
              Trạng thái
            </label>

            <select
              id="c-status"
              value={v.status}
              onChange={e =>
                patch({
                  status: e.target.value as CategoryStatus,
                })
              }
              className={inp}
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
            disabled={busy}
            className="rounded border border-stone-300 px-4 py-2.5"
          >
            Hủy
          </button>

          <button
            type="submit"
            disabled={busy}
            className="rounded bg-[#0f1f3d] px-5 py-2.5 text-white disabled:opacity-60"
          >
            {busy
              ? 'Đang lưu…'
              : mode === 'create'
                ? 'Thêm danh mục'
                : 'Lưu thay đổi'}
          </button>
        </div>
      </form>
    </div>
  );
}