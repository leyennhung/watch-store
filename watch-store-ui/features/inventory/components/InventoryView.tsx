'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Download, History, PackagePlus } from 'lucide-react';
import { useAuthUser } from '@/features/auth/hooks/useAuthUser';

import { adminInventoryService } from '@/features/inventory/services/admin-inventory.service';

import type {
  InventoryPageResponse,
  InventoryProduct,
  InventoryStockStatus,
  InventoryVariant,
  InventoryProductListResponse,
  InventoryVariantListResponse,
} from '@/features/inventory/types/inventory-admin.type';

import InventoryStats from './InventoryStats';
import InventoryProductTable from './InventoryProductTable';
import InventoryVariantTable from './InventoryVariantTable';

const PAGE_SIZE = 10;
const EXPORT_PAGE_SIZE = 100;
const stockStatusLabel: Record<InventoryStockStatus, string> = {
  OK: 'Ổn định',
  LOW: 'Sắp hết',
  OUT: 'Hết hàng',
};
const secondaryActionClass = 'flex min-w-0 items-center justify-center gap-1.5 rounded-md border border-stone-300 bg-white px-2 py-2.5 text-center text-xs font-semibold text-[#0f1f3d] hover:bg-stone-50 disabled:opacity-50 sm:px-4';

async function collectInventory<T>(getPage: (page: number) => Promise<InventoryPageResponse<T>>) {
  const first = await getPage(0);
  const rows = [...first.data];
  for (let page = 1; page < first.totalPages; page++) {
    rows.push(...(await getPage(page)).data);
  }
  return rows;
}

function downloadInventoryCsv(filename: string, rows: (string | number)[][]) {
  const content = rows.map(row => row.map(value => {
    const text = String(value);
    const safe = typeof value === 'string' && /^[\s\uFEFF]*[=+@-]|^[\t\r\n]/.test(text)
      ? "'" + text
      : text;
    return '"' + safe.replaceAll('"', '""') + '"';
  }).join(',')).join('\r\n');
  const url = URL.createObjectURL(new Blob(['\uFEFF', content], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const emptyPage = <T,>(): {
  data: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
} => ({
  data: [],
  page: 0,
  size: PAGE_SIZE,
  totalElements: 0,
  totalPages: 0,
});

const number = (value: number) =>
  new Intl.NumberFormat('vi-VN').format(value);

function Pagination({
  page,
  totalPages,
  totalElements,
  size,
  onPageChange,
}: {
  page: number;
  totalPages: number;
  totalElements: number;
  size: number;
  onPageChange: (page: number) => void;
}) {
  const start = totalElements === 0 ? 0 : page * size + 1;
  const end = Math.min((page + 1) * size, totalElements);

  return (
    <div className="flex flex-col gap-3 border-t border-stone-100 px-4 py-3 text-[11px] text-stone-500 sm:flex-row sm:items-center sm:justify-between">
      <span>
        Hiển thị {number(start)}–{number(end)} trong tổng số{' '}
        {number(totalElements)}
      </span>

      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled={page <= 0}
          onClick={() => onPageChange(page - 1)}
          className="rounded border border-stone-200 px-3 py-1.5 disabled:opacity-40"
        >
          ‹ Trước
        </button>

        <span className="px-2">
          Trang {totalPages === 0 ? 0 : page + 1} / {totalPages}
        </span>

        <button
          type="button"
          disabled={page + 1 >= totalPages}
          onClick={() => onPageChange(page + 1)}
          className="rounded border border-stone-200 px-3 py-1.5 disabled:opacity-40"
        >
          Sau ›
        </button>
      </div>
    </div>
  );
}

export default function InventoryView() {
  const { isAdmin, hasPermission } = useAuthUser();
  const canReceiveStock = isAdmin || hasPermission('INVENTORY_MANAGE');
  const [selectedProduct, setSelectedProduct] =
    useState<InventoryProduct | null>(null);

  const [keyword, setKeyword] = useState('');
  const [searchKeyword, setSearchKeyword] = useState('');

  const [page, setPage] = useState(0);
  const [refreshKey, setRefreshKey] = useState(0);

  const [products, setProducts] =
    useState<InventoryProductListResponse>(
      emptyPage<InventoryProduct>(),
    );

  const [variants, setVariants] =
    useState<InventoryVariantListResponse>(
      emptyPage<InventoryVariantListResponse['data'][number]>(),
    );

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [exportError, setExportError] = useState('');
  const [exporting, setExporting] = useState(false);
  const exportPending = useRef(false);

  // API 1: Danh sách sản phẩm
useEffect(() => {
  if (selectedProduct) return;

  let active = true;

  adminInventoryService
    .getProducts({
      keyword: searchKeyword,
      page,
      size: PAGE_SIZE,
    })
    .then((response) => {
      if (!active) return;

      setProducts(response);
      setError('');
    })
    .catch((err: unknown) => {
      if (!active) return;

      setError(
        err instanceof Error
          ? err.message
          : 'Không thể tải danh sách sản phẩm.',
      );
    })
    .finally(() => {
      if (active) setLoading(false);
    });

  return () => {
    active = false;
  };
}, [selectedProduct, searchKeyword, page, refreshKey]);


// API 2: Danh sách variant
useEffect(() => {
  if (!selectedProduct) return;

  let active = true;

  adminInventoryService
    .getProductVariants(selectedProduct.id, {
      keyword: searchKeyword,
      page,
      size: PAGE_SIZE,
    })
    .then((response) => {
      if (!active) return;

      setVariants(response);
      setError('');
    })
    .catch((err: unknown) => {
      if (!active) return;

      setError(
        err instanceof Error
          ? err.message
          : 'Không thể tải danh sách các phiên bản.',
      );
    })
    .finally(() => {
      if (active) setLoading(false);
    });

  return () => {
    active = false;
  };
}, [selectedProduct, searchKeyword, page, refreshKey]);

  const openProduct = (product: InventoryProduct) => {
    setLoading(true);
    setError('');

    setSelectedProduct(product);
    setKeyword('');
    setSearchKeyword('');
    setPage(0);
    setVariants(emptyPage());
  };

  const backToProducts = () => {
    setLoading(true);
    setError('');

    setSelectedProduct(null);
    setKeyword('');
    setSearchKeyword('');
    setPage(0);
  };

  const handleSearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const nextKeyword = keyword.trim();

    if (nextKeyword === searchKeyword && page === 0) return;

    setLoading(true);
    setError('');

    setPage(0);
    setSearchKeyword(nextKeyword);
  };

  const resetSearch = () => {
    if (searchKeyword || page !== 0) {
      setLoading(true);
      setError('');
    }

    setKeyword('');
    setSearchKeyword('');
    setPage(0);
  };

  const refresh = () => {
    setLoading(true);
    setError('');
    setRefreshKey((current) => current + 1);
  };

  const handlePageChange = (nextPage: number) => {
    if (nextPage === page) return;

    setLoading(true);
    setError('');
    setPage(nextPage);
  };

  const exportStock = async () => {
    if (exportPending.current) return;

    exportPending.current = true;
    setExporting(true);
    setExportError('');
    try {
      const date = new Date().toLocaleDateString('sv-SE');
      if (selectedProduct) {
        const rows = await collectInventory<InventoryVariant>(page =>
          adminInventoryService.getProductVariants(selectedProduct.id, {
            keyword: searchKeyword, page, size: EXPORT_PAGE_SIZE,
          }),
        );
        downloadInventoryCsv('ton-kho-phien-ban-' + selectedProduct.id + '-' + date + '.csv', [
          ['Sản phẩm', 'SKU', 'Phiên bản', 'Tồn thực tế', 'Giữ chỗ', 'Khả dụng', 'Ngưỡng', 'Tình trạng'],
          ...rows.map(row => [
            selectedProduct.name, row.sku, row.variantName, row.stockQuantity, row.reservedQuantity,
            row.availableQuantity, row.minStock, stockStatusLabel[row.stockStatus],
          ]),
        ]);
      } else {
        const rows = await collectInventory<InventoryProduct>(page =>
          adminInventoryService.getProducts({ keyword: searchKeyword, page, size: EXPORT_PAGE_SIZE }),
        );
        downloadInventoryCsv('ton-kho-san-pham-' + date + '.csv', [
          ['ID sản phẩm', 'Sản phẩm', 'Slug', 'Số phiên bản', 'Tồn thực tế', 'Giữ chỗ', 'Khả dụng', 'Tình trạng'],
          ...rows.map(row => [
            row.id, row.name, row.slug, row.totalVariants, row.totalStock, row.totalReserved,
            row.totalAvailable, stockStatusLabel[row.stockStatus],
          ]),
        ]);
      }
    } catch {
      setExportError('Không thể xuất tồn kho. Vui lòng thử lại.');
    } finally {
      exportPending.current = false;
      setExporting(false);
    }
  };

  const currentData = selectedProduct ? variants : products;

  return (
    <main className="min-h-screen bg-[#f7f5f0] text-slate-800">
      <div className="mx-auto max-w-[1600px] px-4 py-5 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-5 space-y-4">
          <div>
            <div className="mb-2 text-[11px] uppercase tracking-[0.18em] text-stone-500">
              Admin / Sản phẩm & kho hàng /{' '}
              <span className="text-[#8a6a2d]">Quản lý kho hàng</span>
            </div>

            <h1 className="font-serif text-3xl text-[#242424] sm:text-4xl">
              Quản lý kho hàng
            </h1>

            <p className="mt-2 text-sm text-stone-500">
              Theo dõi số lượng tồn, hàng giữ chỗ và tồn khả dụng
              theo từng sản phẩm và biến thể.
            </p>
          </div>

          <div className="grid grid-flow-col auto-cols-fr gap-2 sm:flex sm:justify-end">
            <button
              type="button"
              onClick={refresh}
              disabled={loading}
              className={secondaryActionClass}
            >
              ↻ Làm mới
            </button>
            <button
              type="button"
              onClick={exportStock}
              disabled={exporting || loading || !!error}
              className={secondaryActionClass}
            >
              <Download size={16} className="hidden shrink-0 sm:block" aria-hidden="true" />
              {exporting ? 'Đang xuất CSV…' : 'Xuất tồn kho (CSV)'}
            </button>
            {canReceiveStock && (
              <>
                <Link href="/admin/inventory/receipts"
                  className={secondaryActionClass}>
                  <History size={17} className="hidden shrink-0 sm:block" aria-hidden="true" /> Lịch sử phiếu nhập
                </Link>
                <Link href={selectedProduct
                  ? `/admin/inventory/receipts/new?productId=${selectedProduct.id}`
                  : '/admin/inventory/receipts/new'}
                  className="flex min-w-0 items-center justify-center gap-2 rounded-md bg-[#e3bd70] px-2 py-2.5 text-center text-xs font-semibold text-[#0f1f3d] hover:bg-[#f4d69f] sm:px-4">
                  <PackagePlus size={17} className="hidden shrink-0 sm:block" aria-hidden="true" /> Tạo phiếu nhập kho
                </Link>
              </>
            )}
          </div>
        </div>

        {exportError && <p role="alert" className="mb-4 text-right text-sm text-red-700">{exportError}</p>}

        {/* Thống kê: chỉ hiển thị khi đang xem sản phẩm */}
        {!selectedProduct && (
          <div className="mb-5">
            <InventoryStats
              products={products.data}
              totalProducts={products.totalElements}
            />
          </div>
        )}

        <section className="overflow-hidden rounded-xl border border-stone-200 bg-white shadow-sm">
          {/* Breadcrumb và tiêu đề */}
          <div className="border-b border-stone-200 px-4 py-4 sm:px-5">
            {selectedProduct ? (
              <>
                <button
                  type="button"
                  onClick={backToProducts}
                  className="mb-3 text-xs font-semibold text-[#8a6a2d] hover:underline"
                >
                  ← Quay lại danh sách sản phẩm
                </button>

                <h2 className="font-display text-xl text-[#0f1f3d]">
                  Phiên bản tồn kho
                </h2>

                <p className="mt-1 text-xs text-stone-500">
                  {selectedProduct.name}
                  {' · '}
                  {selectedProduct.totalVariants} phiên bản
                </p>
              </>
            ) : (
              <>
                <h2 className="font-display text-xl text-[#0f1f3d]">
                  Danh sách sản phẩm tồn kho
                </h2>
              </>
            )}
          </div>

          {/* Tìm kiếm */}
          <div className="border-b border-stone-100 bg-[#fdfcf9] px-4 py-3 sm:px-5">
            <form
              onSubmit={handleSearch}
              className="flex flex-col gap-2 sm:flex-row"
            >
              <input
                value={keyword}
                onChange={(event) => setKeyword(event.target.value)}
                placeholder={
                  selectedProduct
                    ? 'Tìm SKU hoặc mã tổ hợp biến thể...'
                    : 'Tìm tên hoặc slug sản phẩm...'
                }
                className="w-full max-w-md rounded-md border border-stone-200 bg-white px-3 py-2.5 text-xs outline-none focus:border-[#a58a53]"
              />

              <button
                type="submit"
                className="rounded-md bg-[#17283d] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#263d56]"
              >
                Tìm kiếm
              </button>

              <button
                type="button"
                onClick={resetSearch}
                className="rounded-md border border-stone-200 bg-white px-4 py-2.5 text-xs text-stone-600 hover:bg-stone-50"
              >
                Đặt lại
              </button>
            </form>
          </div>

          {/* Lỗi */}
          {error && (
            <div
              role="alert"
              className="m-4 flex flex-wrap items-center justify-between gap-3 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              <span>{error}</span>
              <button
                type="button"
                onClick={refresh}
                className="font-semibold underline"
              >
                Thử lại
              </button>
            </div>
          )}

          {/* Nội dung */}
          {loading ? (
            <div className="py-20 text-center text-sm text-stone-500">
              Đang tải dữ liệu tồn kho...
            </div>
          ) : error ? null : selectedProduct ? (
            <InventoryVariantTable variants={variants.data} />
          ) : (
            <InventoryProductTable
              products={products.data}
              onSelect={openProduct}
            />
          )}

          {/* Phân trang */}
          {!loading && !error && (
            <Pagination
              page={currentData.page}
              size={currentData.size}
              totalElements={currentData.totalElements}
              totalPages={currentData.totalPages}
              onPageChange={handlePageChange}
            />
          )}
        </section>
      </div>
    </main>
  );
}
