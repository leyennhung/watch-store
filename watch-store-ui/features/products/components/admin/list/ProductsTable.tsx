import Link from 'next/link';
import type { ProductListItem, ProductStatus } from '@/features/products/types/product.type';

type Props = {
  rows: ProductListItem[];
  start: number;
  selected: Set<number>;
  onToggle: (id: number) => void;
  onToggleAll: () => void;
  onDelete: (product: ProductListItem) => void;
};

function formatVND(value: number | null): string {
  if (value == null) return '—';

  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    maximumFractionDigits: 0,
  }).format(value);
}

const STATUS_OPTIONS: Record<
  ProductStatus,
  { label: string; cls: string }
> = {
  ACTIVE: {
    label: 'Đang bán',
    cls: 'bg-emerald-50 text-emerald-700',
  },
  INACTIVE: {
    label: 'Tạm ẩn',
    cls: 'bg-stone-100 text-stone-600',
  },
  DRAFT: {
    label: 'Bản nháp',
    cls: 'bg-amber-50 text-amber-700',
  },
  OUT_OF_STOCK: {
    label: 'Hết hàng',
    cls: 'bg-red-50 text-red-700',
  },
};

export default function ProductsTable({
  rows,
  start,
  selected,
  onToggle,
  onToggleAll,
  onDelete,
}: Props) {
  const allSelected =
    rows.length > 0 &&
    rows.every((product) => selected.has(product.id));

  return (
    <div data-admin-table-container className="min-w-0 w-full">
      <table data-admin-fit-table data-admin-table="products" className="w-full text-left text-xs">
        <thead>
          <tr className="border-b border-stone-200 bg-[#f6f2e9] text-[10px] uppercase tracking-wider text-stone-500">
            <th className="w-10 px-3 py-3">
              <input
                type="checkbox"
                checked={allSelected}
                onChange={onToggleAll}
                aria-label="Chọn tất cả"
                className="accent-[#0f1f3d]"
              />
            </th>

            <th className="w-8 px-1 py-3">STT</th>

            {[
              'Sản phẩm',
              'Thương hiệu',
              'Danh mục',
              'Giá bán (VND)',
              'Trạng thái',
              'Hành động',
            ].map((heading) => (
              <th
                key={heading}
                className="px-3 py-3 font-semibold"
              >
                {heading}
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          {rows.map((product, index) => {
            const status =
              STATUS_OPTIONS[product.status] ??
              STATUS_OPTIONS.DRAFT;

            const originalPrice =
              product.minOriginalPrice;

            const salePrice = product.minSalePrice;

            const hasDiscount =
              originalPrice != null &&
              salePrice != null &&
              salePrice < originalPrice;

            const displayPrice =
              salePrice ?? originalPrice;

            return (
              <tr
                key={product.id}
                className="border-b border-stone-100 align-middle hover:bg-[#fbf8f2]"
              >
                {/* CHECKBOX */}
                <td data-admin-cell="Chọn sản phẩm" className="px-3 py-3">
                  <input
                    type="checkbox"
                    checked={selected.has(product.id)}
                    onChange={() => onToggle(product.id)}
                    aria-label={`Chọn ${product.name}`}
                    className="accent-[#0f1f3d]"
                  />
                </td>

                {/* NUMBER */}
                <td data-admin-cell="Thứ tự" className="px-1 py-3 text-stone-400">
                  {start + index + 1}
                </td>

                {/* PRODUCT */}
                <td data-admin-cell="Sản phẩm" className="px-3 py-3">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <div className="h-12 w-12 shrink-0 overflow-hidden rounded bg-stone-100">
                      {product.mainImageUrl ? (
                        <img
                          src={product.mainImageUrl}
                          alt={product.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-[10px] text-stone-400">
                          No image
                        </div>
                      )}
                    </div>

                    <div className="min-w-0">
                      <b className="block break-words font-display text-sm leading-snug text-[#0f1f3d]">
                        {product.name}
                      </b>

                      <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[10px] text-stone-500">
                        <span>ID: {product.id}</span>
                        <span className="text-stone-300">|</span>
                        <span className="break-all">
                            Slug: {product.slug}
                        </span>
                        </div>
                    </div>
                  </div>
                </td>

                {/* BRAND */}
                <td data-admin-cell="Thương hiệu" className="px-3 py-3">
                  <span className="font-medium text-stone-700">
                    {product.brandName ?? '—'}
                  </span>
                </td>

                {/* CATEGORY */}
                <td data-admin-cell="Danh mục" className="px-3 py-3">
                  <span className="rounded bg-[#efe9dc] px-2 py-1 text-[10px] text-stone-700">
                    {product.categoryName ?? '—'}
                  </span>
                </td>

                {/* PRICE */}
                <td data-admin-cell="Giá bán" className="whitespace-nowrap px-3 py-3 font-semibold text-[#0f1f3d]">
                  {formatVND(displayPrice)}

                  {hasDiscount && (
                    <s className="block text-[10px] font-normal text-stone-400">
                      {formatVND(originalPrice)}
                    </s>
                  )}
                </td>

                {/* STATUS */}
                <td data-admin-cell="Trạng thái" className="px-3 py-3">
                  <span
                    className={`rounded px-2 py-1 text-[10px] font-semibold ${status.cls}`}
                  >
                    {status.label}
                  </span>
                </td>

                {/* ACTIONS */}
                <td data-admin-cell="Hành động" className="px-3 py-3">
                  <div className="flex gap-2 text-[10px] font-semibold uppercase tracking-wider">
                    <Link
                      data-admin-action
                      href={`/admin/products/${product.id}/edit`}
                      className="rounded border border-stone-300 px-2.5 py-1.5 hover:bg-stone-50"
                    >
                      Sửa
                    </Link>

                    <button
                      type="button"
                      onClick={() => onDelete(product)}
                      disabled={product.status === 'INACTIVE'}
                      className="rounded border border-red-200 px-2.5 py-1.5 text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Xóa
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}

          {rows.length === 0 && (
            <tr>
              <td
                colSpan={8}
                className="px-3 py-14 text-center text-stone-400"
              >
                Không có sản phẩm phù hợp.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
