'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { ApiError } from '@/lib/http/http-client';
import { adminProductService } from '@/features/products/services/products/admin-product.service';
import type { ProductListItem } from '@/features/products/types/product.type';
import ProductStats from './ProductStats';
import ProductsTable from './ProductsTable';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const PAGE_SIZE = 15;

const STATUS_OPTIONS = [
  { id: 'all', label: 'Tất cả trạng thái' },
  { id: 'ACTIVE', label: 'Đang bán' },
  { id: 'INACTIVE', label: 'Tạm ẩn' },
  { id: 'DRAFT', label: 'Bản nháp' },
  { id: 'OUT_OF_STOCK', label: 'Hết hàng' },
] as const;

type StatusFilter = (typeof STATUS_OPTIONS)[number]['id'];
type Props = { flash: string };

function getErrorMessage(error: unknown): string {
  if (error instanceof ApiError || error instanceof Error) return error.message;
  return 'Đã xảy ra lỗi không xác định.';
}

export default function ProductsView({ flash }: Props) {
  const [products, setProducts] = useState<ProductListItem[]>([]);
  const [page, setPage] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [draft, setDraft] = useState('');
  const [keyword, setKeyword] = useState('');
  const [status, setStatus] = useState<StatusFilter>('all');
  const [selected, setSelected] = useState<Set<number>>(() => new Set());
  const [notice, setNotice] = useState(flash);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [toDelete, setToDelete] = useState<ProductListItem | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const reload = useCallback(() => {
    setLoading(true);
    setError('');
    setReloadKey((value) => value + 1);
  }, []);

  useEffect(() => {
  let cancelled = false;

  adminProductService.getProducts({
    page,
    size: PAGE_SIZE,
    keyword,
    status: status === 'all' ? undefined : status,
  })
    .then((result) => {
      if (cancelled) return;
      setProducts(result.data ?? []);
      setTotalElements(result.totalElements ?? 0);
      setError('');
    })
    .catch((err: unknown) => {
      if (cancelled) return;
      setProducts([]);
      setTotalElements(0);
      setError(getErrorMessage(err));
    })
    .finally(() => {
      if (!cancelled) setLoading(false);
    });

  return () => { cancelled = true; };
}, [page, keyword, status, reloadKey]);

  const rows = products;
  const totalPages = Math.max(1, Math.ceil(totalElements / PAGE_SIZE));
  const start = page * PAGE_SIZE;

    function resetFilters() {
    setDraft('');
    setKeyword('');
    setStatus('all');
    setPage(0);
    setSelected(new Set());
    reload();
    }

  function changePage(nextPage: number) {
    if (nextPage < 0 || nextPage >= totalPages || nextPage === page) return;
    setLoading(true);
    setError('');
    setPage(nextPage);
    setSelected(new Set());
  }

  function toggle(id: number) {
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function toggleAll() {
    setSelected((current) => {
      const next = new Set(current);
      const allSelected = rows.length > 0 && rows.every((product) => next.has(product.id));

      rows.forEach((product) => {
        if (allSelected) next.delete(product.id);
        else next.add(product.id);
      });

      return next;
    });
  }

  async function confirmDelete() {
    if (!toDelete || busy) return;
    const product = toDelete;
    setBusy(true);
    setError('');
    try {
        // API xoá
      await adminProductService.deleteProduct(product.id);
      setNotice(`Đã xóa sản phẩm "${product.name}".`);
      setSelected((current) => {
        const next = new Set(current);
        next.delete(product.id);
        return next;
      });
      setToDelete(null);
      reload();
    } catch (err) {
      setError(getErrorMessage(err));
      setToDelete(null);
    } finally {
      setBusy(false);
    }
  }

  function exportCsv() {
    const header = ['ID', 'Slug', 'Tên sản phẩm', 'Thương hiệu', 'Danh mục', 'Giá niêm yết', 'Giá khuyến mãi', 'Trạng thái'];
    const data = rows.map((product) => [
      String(product.id), product.slug, product.name, product.brandName ?? '',
      product.categoryName ?? '', String(product.minOriginalPrice ?? ''),
      String(product.minSalePrice ?? ''), product.status,
    ]);

    const csv = '\uFEFF' + [header, ...data]
      .map((row) => row.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(','))
      .join('\r\n');

    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'san-pham-trang-hien-tai.csv';
    link.click();
    URL.revokeObjectURL(url);
  }

  const selectClass = 'rounded border border-stone-300 bg-white px-3 py-2.5 text-xs outline-none focus:border-[#9a7b3c]';

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* HEADER */}
      <div>
        <p className="text-[11px] text-stone-500">
          ADMIN / SẢN PHẨM & KHO HÀNG / <b className="text-[#9a7b3c]">DANH SÁCH SẢN PHẨM</b>
        </p>

        <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl text-[#0f1f3d] md:text-4xl">Quản Lý Sản Phẩm</h1>
            <p className="mt-1 max-w-md text-sm text-stone-600">
              Quản lý thông tin, giá bán, hình ảnh và trạng thái sản phẩm trên website.
            </p>
          </div>

          <div className="flex flex-wrap gap-2 text-[11px] font-semibold uppercase tracking-wider">
            <button type="button" disabled className="rounded border border-stone-300 bg-white px-4 py-2.5 opacity-50">
              ↥ Nhập từ file
            </button>
            <button type="button" onClick={exportCsv} disabled={loading || rows.length === 0}
              className="rounded border border-stone-300 bg-white px-4 py-2.5 disabled:opacity-50">
              ↧ Xuất CSV
            </button>
            <Link href="/admin/products/new" className="rounded bg-[#e6b457] px-4 py-2.5 text-[#0f1f3d]">
              + Thêm sản phẩm mới
            </Link>
          </div>
        </div>
      </div>

      {/* NOTIFICATION */}
      {notice && (
        <div role="status" className="flex items-center justify-between rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs text-emerald-800">
          <span>{notice}</span>
          <button type="button" onClick={() => setNotice('')} aria-label="Đóng thông báo">✕</button>
        </div>
      )}

      {error && (
        <div role="alert" className="flex items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
          <span>{error}</span>
          <button type="button" onClick={reload} className="font-semibold underline">Thử lại</button>
        </div>
      )}

      {/* STATISTICS */}
      <ProductStats reloadKey={reloadKey} />

      {/* FILTERS */}
      <section className="rounded-xl border border-stone-200 bg-white p-4">
        <form onSubmit={(event) => {
            event.preventDefault();
            setKeyword(draft.trim());
            setPage(0);
            setSelected(new Set());
            reload();
            }} className="flex flex-wrap items-center gap-3">
          <label className="flex min-w-[220px] flex-1 items-center gap-2 rounded border border-stone-300 px-3 py-2.5 text-xs">
            <span className="text-stone-400">⌕</span>
            <input value={draft} onChange={(event) => setDraft(event.target.value)}
              placeholder="Tìm tên, slug, thương hiệu..." className="w-full outline-none" />
          </label>

          <select
            aria-label="Trạng thái sản phẩm"
            value={status}
            onChange={(event) => {
                setStatus(event.target.value as StatusFilter);
                setPage(0);
                setSelected(new Set());
                reload();
            }}
            className={selectClass}
            >
            {STATUS_OPTIONS.map((option) => (
                <option key={option.id} value={option.id}>{option.label}</option>
            ))}
            </select>

          <button type="button" onClick={resetFilters}
            className="rounded border border-stone-300 px-3 py-2.5 text-xs">
            ↻ Đặt lại
          </button>
          {/* <button type="submit"
            className="rounded bg-black px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white">
            Lọc
          </button> */}
        </form>
      </section>

      {/* PRODUCT TABLE */}
      <section className="overflow-hidden rounded-xl border border-stone-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 px-4 py-3 text-xs">
          <span className="text-stone-600">
            {selected.size > 0
              ? `Đã chọn ${selected.size} sản phẩm`
              : `Tìm thấy ${totalElements} sản phẩm phù hợp`}
          </span>
          {/* <button type="button" onClick={reload} disabled={loading}
            className="rounded border border-stone-300 px-3 py-2 disabled:opacity-50">
            ↻ Làm mới
          </button> */}
        </div>

        {loading ? (
          <div className="flex min-h-64 items-center justify-center text-sm text-stone-500">
            Đang tải danh sách sản phẩm...
          </div>
        ) : (
          <ProductsTable rows={rows} start={start} selected={selected}
            onToggle={toggle} onToggleAll={toggleAll} onDelete={setToDelete} />
        )}

        {/* PAGINATION */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-stone-200 bg-[#f6f2e9] px-4 py-3">
        {/* Thông tin sản phẩm */}
        <span className="text-xs text-stone-600">
            Hiển thị {totalElements > 0 ? start + 1 : 0}–
            {Math.min(start + products.length, totalElements)} trong tổng số{" "}
            {totalElements} sản phẩm
        </span>

        {/* Sliding Pagination */}
        {totalPages > 1 && (
            <div className="flex items-center gap-1">
            {/* Trang trước */}
            <button
                type="button"
                disabled={loading || page === 0}
                onClick={() => changePage(page - 1)}
                aria-label="Trang trước"
                className="flex h-8 w-8 items-center justify-center rounded hover:bg-stone-100 disabled:cursor-not-allowed disabled:opacity-30"
            >
                <ChevronLeft size={16} />
            </button>

            {/* Hiển thị tối đa 5 trang */}
            {Array.from(
                { length: Math.min(5, totalPages) },
                (_, index) => {
                const visiblePages = Math.min(5, totalPages);

                const startPage = Math.max(
                    0,
                    Math.min(
                    page - Math.floor(visiblePages / 2),
                    totalPages - visiblePages
                    )
                );

                return startPage + index;
                }
            ).map((pageIndex) => (
                <button
                key={pageIndex}
                type="button"
                disabled={loading}
                onClick={() => changePage(pageIndex)}
                aria-label={`Trang ${pageIndex + 1}`}
                aria-current={pageIndex === page ? "page" : undefined}
                className={`h-8 min-w-8 rounded px-2 text-xs font-medium transition-colors disabled:cursor-not-allowed ${
                    pageIndex === page
                    ? "bg-[#0f1f3d] text-white"
                    : "text-stone-600 hover:bg-stone-100"
                }`}
                >
                {pageIndex + 1}
                </button>
            ))}

            {/* Trang sau */}
            <button
                type="button"
                disabled={loading || page >= totalPages - 1}
                onClick={() => changePage(page + 1)}
                aria-label="Trang sau"
                className="flex h-8 w-8 items-center justify-center rounded hover:bg-stone-100 disabled:cursor-not-allowed disabled:opacity-30"
            >
                <ChevronRight size={16} />
            </button>
            </div>
        )}
        </div>

      </section>

      {/* DELETE CONFIRMATION */}
      {toDelete && (
        <div role="dialog" aria-modal="true" aria-labelledby="delete-product-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <h2 id="delete-product-title" className="font-display text-xl text-[#0f1f3d]">
              Xóa sản phẩm?
            </h2>
            <p className="mt-2 text-sm text-stone-600">
              Xác nhận xoá Sản phẩm <b>{toDelete.name}</b> khỏi danh sách sản phẩm .
            </p>

            <div className="mt-5 flex justify-end gap-2 text-xs font-semibold">
              <button type="button" disabled={busy} onClick={() => setToDelete(null)}
                className="rounded border border-stone-300 px-4 py-2.5">
                Hủy
              </button>
              <button type="button" disabled={busy} onClick={confirmDelete}
                className="rounded bg-red-600 px-4 py-2.5 text-white disabled:opacity-60">
                {busy ? 'Đang xử lý...' : 'Xác nhận xóa'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}