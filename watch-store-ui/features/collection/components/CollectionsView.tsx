
'use client';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { brandService } from '@/features/brand/services/brand.service';
import { collectionService } from '../services/collection.service';
import type {
  AdminCollection,
  AdminCollectionRequest,
  CollectionStatus,
} from '../types/collection.type';
import CollectionsStats from './CollectionsStats';
import CollectionsTable, {type SortOrder,} from './CollectionsTable';
import CollectionFormDialog, {type BrandOption} from './CollectionFormDialog';
import CollectionDeleteDialog from './CollectionDeleteDialog';

const PAGE = 10;

type StatusFilter = 'all' | CollectionStatus;
type BrandFilter = 'all' | number;

const norm = (value: string) =>
  value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd');

export default function CollectionsView() {
  // DATA
  const [collections, setCollections] = useState<AdminCollection[]>([]);
  const [brands, setBrands] = useState<BrandOption[]>([]);

  // LOADING
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  // NOTIFICATION
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  // FILTER
  const [q, setQ] = useState('');
  const [status, setStatus] = useState<StatusFilter>('all');
  const [brandId, setBrandId] = useState<BrandFilter>('all');
  const [page, setPage] = useState(1);
  const [sortOrder, setSortOrder] = useState<SortOrder>('asc');

  // CREATE / EDIT
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<AdminCollection | null>(null);

  // DELETE
  const [toDelete, setToDelete] = useState<AdminCollection | null>(null);
  const [deleteError, setDeleteError] = useState('');

  // API
  const loadCollections = useCallback(async () => {
    const data = await collectionService.getAllCollections();
    setCollections(data);
  }, []);

  useEffect(() => {
    let active = true;

    Promise.all([
      collectionService.getAllCollections(),
      brandService.getAllBrands(),
    ])
      .then(([collectionData, brandData]) => {
        if (!active) return;

        setCollections(collectionData);
        setBrands(
          brandData.map(brand => ({
            id: brand.id,
            name: brand.name,
          }))
        );
      })
      .catch(err => {
        if (!active) return;

        setError(
          err instanceof Error
            ? err.message
            : 'Không thể tải dữ liệu quản lý bộ sưu tập.'
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  // FILTER
  const filtered = useMemo(() => {
    const tokens = norm(q).split(/\s+/).filter(Boolean);

    return collections.filter(c => {
      const haystack = norm(
        `${c.name} ${c.slug} ${c.brandName ?? ''}`
      );

      if (
        tokens.length &&
        !tokens.every(token => haystack.includes(token))
      ) {
        return false;
      }

      if (brandId !== 'all' && c.brandId !== brandId) {
        return false;
      }

      if (status !== 'all' && c.status !== status) {
        return false;
      }

      return true;
    });
  }, [collections, q, brandId, status]);

  // SORT
        const sorted = useMemo(() => {
        return sortOrder === 'asc'
            ? filtered
            : [...filtered].reverse();
        }, [filtered, sortOrder]);

        function toggleSort() {
        setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc');
        setPage(1);
        }

        // PAGINATION
        const pages = Math.max(1, Math.ceil(sorted.length / PAGE));
        const cur = Math.min(page, pages);

        const shown = sorted.slice(
        (cur - 1) * PAGE,
        cur * PAGE
        );

  function reset() {
    setQ('');
    setBrandId('all');
    setStatus('all');
    setSortOrder('asc');
    setPage(1);
    }

  // CREATE / EDIT
  function openCreate() {
    setEditing(null);
    setFormOpen(true);
    setNotice('');
  }

  function openEdit(collection: AdminCollection) {
    setEditing(collection);
    setFormOpen(true);
    setNotice('');
  }

  async function handleSave(
    payload: AdminCollectionRequest
  ): Promise<boolean> {
    if (busy) return false;

    setBusy(true);
    setNotice('');

    try {
      if (editing) {
        await collectionService.updateCollection(editing.id, payload);
      } else {
        await collectionService.createCollection(payload);
      }

      await loadCollections();

      setNotice(
        editing
          ? `Đã cập nhật bộ sưu tập "${editing.name}".`
          : 'Đã thêm bộ sưu tập thành công.'
      );

      setFormOpen(false);
      setEditing(null);

      return true;
    } catch (err) {
      setNotice(
        err instanceof Error
          ? err.message
          : 'Không thể lưu bộ sưu tập.'
      );
      return false;
    } finally {
      setBusy(false);
    }
  }

  // TOGGLE STATUS
  async function handleToggleStatus(c: AdminCollection) {
    if (busy) return;

    setBusy(true);
    setNotice('');

    const nextStatus: CollectionStatus =
      c.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';

    const payload: AdminCollectionRequest = {
      brandId: c.brandId,
      name: c.name,
      slug: c.slug,
      description: c.description,
      image: c.image,
      publicId: c.publicId,
      status: nextStatus,
    };

    try {
      await collectionService.updateCollection(c.id, payload);
      await loadCollections();

      setNotice(
        nextStatus === 'ACTIVE'
          ? `Đã hiện bộ sưu tập "${c.name}".`
          : `Đã ẩn bộ sưu tập "${c.name}".`
      );
    } catch (err) {
      setNotice(
        err instanceof Error
          ? err.message
          : 'Không thể thay đổi trạng thái.'
      );
    } finally {
      setBusy(false);
    }
  }

  // DELETE
  function openDelete(collection: AdminCollection) {
    setToDelete(collection);
    setDeleteError('');
    setNotice('');
  }

  async function confirmDelete() {
    if (!toDelete || busy) return;

    const target = toDelete;

    setBusy(true);
    setDeleteError('');

    try {
      await collectionService.deleteCollection(target.id);
      await loadCollections();

      setToDelete(null);
      setNotice(`Đã xóa bộ sưu tập "${target.name}".`);
    } catch (err) {
      setDeleteError(
        err instanceof Error
          ? err.message
          : 'Không thể xóa bộ sưu tập.'
      );
    } finally {
      setBusy(false);
    }
  }

  // EXPORT CSV
  function exportCsv() {
    const data = [
      [
        'STT',
        'Tên bộ sưu tập',
        'Slug',
        'Thương hiệu',
        'Mô tả',
        'Ảnh',
        'Trạng thái',
        'Ngày cập nhật',
      ],
      ...collections.map((c, index) => [
        String(index + 1),
        c.name,
        c.slug,
        c.brandName ?? '',
        c.description ?? '',
        c.image ?? '',
        c.status,
        c.updatedAt ?? '',
      ]),
    ];

    const csv =
      '\uFEFF' +
      data
        .map(row =>
          row
            .map(value =>
              `"${String(value).replace(/"/g, '""')}"`
            )
            .join(',')
        )
        .join('\r\n');

    const url = URL.createObjectURL(
      new Blob([csv], {
        type: 'text/csv;charset=utf-8',
      })
    );

    const a = document.createElement('a');
    a.href = url;
    a.download = 'bo-suu-tap.csv';
    a.click();

    URL.revokeObjectURL(url);
  }

  const sel =
    'rounded border border-stone-300 bg-white px-3 py-2.5 text-xs outline-none focus:border-[#9a7b3c]';

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* HEADER */}
      <div>
        <p className="text-[11px] text-stone-500">
          ADMIN / SẢN PHẨM &amp; KHO HÀNG /{' '}
          <b className="text-[#9a7b3c]">
            QUẢN LÝ BỘ SƯU TẬP
          </b>
        </p>

        <span className="mt-3 inline-block rounded border border-stone-200 bg-white px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#9a7b3c]">
          Bộ sưu tập đồng hồ
        </span>

        <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl text-[#0f1f3d] md:text-4xl">
              Quản Lý Bộ Sưu Tập
            </h1>

            <p className="mt-3 max-w-md text-sm text-stone-500">
              Tổ chức và quản lý các bộ sưu tập đồng hồ
              theo thương hiệu trên website HORLOGE Genève.
            </p>
          </div>

          <div className="flex flex-wrap gap-2 text-[11px] font-semibold uppercase tracking-wider">
            <button
              type="button"
              onClick={exportCsv}
              disabled={loading || !!error}
              className="rounded border border-stone-300 bg-white px-4 py-2.5 disabled:opacity-50"
            >
              ↧ Xuất file (CSV)
            </button>

            <button
              type="button"
              onClick={openCreate}
              disabled={busy || loading || !!error}
              className="rounded bg-[#e6b457] px-4 py-2.5 text-[#0f1f3d] disabled:opacity-50"
            >
              + Thêm bộ sưu tập mới
            </button>
          </div>
        </div>
      </div>

      {/* NOTIFICATION */}
      {notice && (
        <p
          role="status"
          className="flex items-center justify-between rounded-lg border border-stone-200 bg-white px-4 py-2.5 text-xs text-stone-700"
        >
          {notice}

          <button
            type="button"
            onClick={() => setNotice('')}
            aria-label="Đóng thông báo"
            className="ml-4"
          >
            ✕
          </button>
        </p>
      )}

      {/* STATS */}
      <CollectionsStats collections={collections} />

      {/* FILTERS */}
      <section className="rounded-xl border border-stone-200 bg-white p-4">
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex min-w-[220px] flex-1 items-center gap-2 rounded border border-stone-300 px-3 py-2.5 text-xs">
            <span className="text-stone-400">⌕</span>

            <input
              value={q}
              onChange={e => {
                setQ(e.target.value);
                setPage(1);
              }}
              placeholder="Tìm theo tên bộ sưu tập, slug, thương hiệu…"
              aria-label="Tìm bộ sưu tập"
              className="w-full outline-none"
            />
          </label>

          <select
            aria-label="Thương hiệu"
            value={brandId}
            onChange={e => {
              const value = e.target.value;

              setBrandId(
                value === 'all' ? 'all' : Number(value)
              );
              setPage(1);
            }}
            className={sel}
          >
            <option value="all">Tất cả thương hiệu</option>

            {brands.map(brand => (
              <option key={brand.id} value={brand.id}>
                {brand.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Trạng thái"
            value={status}
            onChange={e => {
              setStatus(e.target.value as StatusFilter);
              setPage(1);
            }}
            className={sel}
          >
            <option value="all">Tất cả trạng thái</option>
            <option value="ACTIVE">Đang hiển thị</option>
            <option value="INACTIVE">Tạm ẩn</option>
          </select>

          <button
            type="button"
            onClick={reset}
            aria-label="Đặt lại bộ lọc"
            className="rounded border border-stone-300 px-3 py-2.5 text-xs"
          >
            ↻
          </button>
        </div>
      </section>

      {/* TABLE + PAGINATION */}
      <section className="overflow-hidden rounded-xl border border-stone-200 bg-white">
        {loading ? (
          <div className="px-4 py-16 text-center text-sm text-stone-500">
            Đang tải danh sách bộ sưu tập...
          </div>
        ) : error ? (
          <div className="px-4 py-16 text-center">
            <p className="text-sm text-red-600">{error}</p>

            <button
              type="button"
              onClick={() => {
                setLoading(true);
                setError('');

                loadCollections()
                  .catch(err => {
                    setError(
                      err instanceof Error
                        ? err.message
                        : 'Không thể tải bộ sưu tập.'
                    );
                  })
                  .finally(() => setLoading(false));
              }}
              className="mt-3 rounded border border-stone-300 px-4 py-2 text-xs"
            >
              Thử lại
            </button>
          </div>
        ) : (
          <CollectionsTable
            collections={shown}
            startIndex={(cur - 1) * PAGE}
            total={sorted.length}
            sortOrder={sortOrder}
            busy={busy}
            onSort={toggleSort}
            onEdit={openEdit}
            onDelete={openDelete}
            onToggleStatus={handleToggleStatus}
            />
        )}

        {!loading && !error && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-stone-200 bg-[#f6f2e9] px-4 py-3 text-xs text-stone-600">
            <span>
              Đang hiển thị <b>{shown.length}</b> trên tổng số{' '}
              <b>{filtered.length}</b> bộ sưu tập
            </span>

            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled={cur === 1}
                onClick={() => setPage(cur - 1)}
                className="px-2 py-1 disabled:opacity-30"
                aria-label="Trang trước"
              >
                ‹
              </button>

              {Array.from(
                { length: pages },
                (_, i) => i + 1
              ).map(n => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setPage(n)}
                  aria-current={
                    n === cur ? 'page' : undefined
                  }
                  className={`h-7 w-7 rounded ${
                    n === cur
                      ? 'bg-[#0f1f3d] text-white'
                      : 'hover:bg-white'
                  }`}
                >
                  {n}
                </button>
              ))}

              <button
                type="button"
                disabled={cur === pages}
                onClick={() => setPage(cur + 1)}
                className="px-2 py-1 disabled:opacity-30"
                aria-label="Trang sau"
              >
                ›
              </button>
            </div>
          </div>
        )}
      </section>

      {/* CREATE / EDIT */}
      <CollectionFormDialog
        open={formOpen}
        collection={editing}
        brands={brands}
        busy={busy}
        onClose={() => {
          if (!busy) {
            setFormOpen(false);
            setEditing(null);
          }
        }}
        onSave={handleSave}
      />

      {/* DELETE */}
      <CollectionDeleteDialog
        collection={toDelete}
        busy={busy}
        error={deleteError}
        onClose={() => {
          if (!busy) {
            setToDelete(null);
            setDeleteError('');
          }
        }}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
