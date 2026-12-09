
'use client';

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';

import { brandService } from '../services/brand.service';

import type {
  Brand,
  BrandRequest,
  BrandStatus,
} from '../types/brand.type';

import BrandsStats from './BrandsStats';
import BrandsTable, { type SortOrder } from './BrandsTable';
import BrandFormDialog from './BrandFormDialog';
import BrandDeleteDialog from './BrandDeleteDialog';

const PAGE = 10;

type StatusFilter = 'all' | BrandStatus;
type CountryFilter = 'all' | string;

const norm = (value: string) =>
  value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd');

export default function BrandsView() {
  // DATA
  const [brands, setBrands] = useState<Brand[]>([]);

  // LOADING
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  // NOTIFICATION
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  // FILTER
  const [q, setQ] = useState('');
  const [status, setStatus] = useState<StatusFilter>('all');
  const [country, setCountry] = useState<CountryFilter>('all');
  const [sortOrder, setSortOrder] = useState<SortOrder>('asc');
  const [page, setPage] = useState(1);

  // CREATE / EDIT
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Brand | null>(null);

  // DELETE
  const [toDelete, setToDelete] = useState<Brand | null>(null);
  const [deleteError, setDeleteError] = useState('');

  // API
  const loadBrands = useCallback(async () => {
    const data = await brandService.getAllBrands();
    setBrands(data);
  }, []);

  useEffect(() => {
    let active = true;

    brandService
      .getAllBrands()
      .then(data => {
        if (active) setBrands(data);
      })
      .catch(err => {
        if (!active) return;

        setError(
          err instanceof Error
            ? err.message
            : 'Không thể tải dữ liệu quản lý thương hiệu.'
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  // COUNTRY OPTIONS
  const countries = useMemo(() => {
    return Array.from(
      new Set(
        brands
          .map(b => b.country?.trim())
          .filter((value): value is string => Boolean(value))
      )
    ).sort((a, b) => a.localeCompare(b, 'vi'));
  }, [brands]);

  // FILTER
  const filtered = useMemo(() => {
    const tokens = norm(q).split(/\s+/).filter(Boolean);

    return brands.filter(brand => {
      const haystack = norm(
        `${brand.name} ${brand.slug} ${brand.country ?? ''} ${brand.description ?? ''}`
      );

      if (
        tokens.length > 0 &&
        !tokens.every(token => haystack.includes(token))
      ) {
        return false;
      }

      if (country !== 'all' && brand.country?.trim() !== country) {
        return false;
      }

      if (status !== 'all' && brand.status !== status) {
        return false;
      }

      return true;
    });
  }, [brands, q, country, status]);

  // SORT
  // Giữ thứ tự gốc từ API làm thứ tự chuẩn.
  // Khi chọn DESC, đảo toàn bộ danh sách đã lọc.
  const sorted = useMemo(() => {
    return sortOrder === 'asc'
      ? filtered
      : [...filtered].reverse();
  }, [filtered, sortOrder]);

  // PAGINATION
  const pages = Math.max(1, Math.ceil(sorted.length / PAGE));
  const cur = Math.min(page, pages);

  const shown = sorted.slice(
    (cur - 1) * PAGE,
    cur * PAGE
  );

  function toggleSort() {
    setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc');
    setPage(1);
  }

  function reset() {
    setQ('');
    setCountry('all');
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

  function openEdit(brand: Brand) {
    setEditing(brand);
    setFormOpen(true);
    setNotice('');
  }

  async function handleSave(payload: BrandRequest): Promise<void> {
    if (busy) return;

    setBusy(true);
    setNotice('');

    try {
      if (editing) {
        await brandService.updateBrand(editing.id, payload);
      } else {
        await brandService.createBrand(payload);
      }

      await loadBrands();

      setNotice(
        editing
          ? `Đã cập nhật thương hiệu "${payload.name}".`
          : `Đã thêm thương hiệu "${payload.name}".`
      );

      setFormOpen(false);
      setEditing(null);
    } catch (err) {
      // Ném lỗi về form để hiển thị ngay trong dialog.
      throw err;
    } finally {
      setBusy(false);
    }
  }

  // TOGGLE STATUS
  async function handleToggleStatus(brand: Brand) {
    if (busy) return;

    setBusy(true);
    setNotice('');

    const nextStatus: BrandStatus =
      brand.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';

    const payload: BrandRequest = {
      name: brand.name,
      slug: brand.slug,
      country: brand.country,
      description: brand.description,
      logo: brand.logo,
      publicId: brand.publicId,
      status: nextStatus,
    };

    try {
      await brandService.updateBrand(brand.id, payload);
      await loadBrands();

      setNotice(
        nextStatus === 'ACTIVE'
          ? `Đã hiện thương hiệu "${brand.name}".`
          : `Đã ẩn thương hiệu "${brand.name}".`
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
  function openDelete(brand: Brand) {
    setToDelete(brand);
    setDeleteError('');
    setNotice('');
  }

  async function confirmDelete() {
    if (!toDelete || busy) return;

    const target = toDelete;

    setBusy(true);
    setDeleteError('');

    try {
      await brandService.deleteBrand(target.id);
      await loadBrands();

      setToDelete(null);
      setNotice(`Đã xóa thương hiệu "${target.name}".`);
    } catch (err) {
      setDeleteError(
        err instanceof Error
          ? err.message
          : 'Không thể xóa thương hiệu.'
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
        'Tên thương hiệu',
        'Slug',
        'Quốc gia',
        'Mô tả',
        'Logo',
        'Trạng thái',
      ],
      ...sorted.map((brand, index) => [
        String(
          sortOrder === 'asc'
            ? index + 1
            : sorted.length - index
        ),
        brand.name,
        brand.slug,
        brand.country ?? '',
        brand.description ?? '',
        brand.logo ?? '',
        brand.status,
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
    a.download = 'thuong-hieu.csv';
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
            QUẢN LÝ THƯƠNG HIỆU
          </b>
        </p>

        <span className="mt-3 inline-block rounded border border-stone-200 bg-white px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#9a7b3c]">
          Thương hiệu đồng hồ
        </span>

        <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl text-[#0f1f3d] md:text-4xl">
              Quản Lý Thương Hiệu
            </h1>

            <p className="mt-3 max-w-md text-sm text-stone-500">
              Tổ chức và quản lý các thương hiệu đồng hồ
              trên website HORLOGE Genève.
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
              + Thêm thương hiệu mới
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
      <BrandsStats brands={brands} />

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
              placeholder="Tìm theo tên, slug, quốc gia…"
              aria-label="Tìm thương hiệu"
              className="w-full outline-none"
            />
          </label>

          <select
            aria-label="Quốc gia"
            value={country}
            onChange={e => {
              setCountry(e.target.value);
              setPage(1);
            }}
            className={sel}
          >
            <option value="all">Tất cả quốc gia</option>

            {countries.map(value => (
              <option key={value} value={value}>
                {value}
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
            title="Đặt lại bộ lọc"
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
            Đang tải danh sách thương hiệu...
          </div>
        ) : error ? (
          <div className="px-4 py-16 text-center">
            <p className="text-sm text-red-600">{error}</p>

            <button
              type="button"
              onClick={() => {
                setLoading(true);
                setError('');

                loadBrands()
                  .catch(err => {
                    setError(
                      err instanceof Error
                        ? err.message
                        : 'Không thể tải thương hiệu.'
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
          <BrandsTable
            brands={shown}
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
              <b>{filtered.length}</b> thương hiệu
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
      <BrandFormDialog
        open={formOpen}
        brand={editing}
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
      <BrandDeleteDialog
        brand={toDelete}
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
