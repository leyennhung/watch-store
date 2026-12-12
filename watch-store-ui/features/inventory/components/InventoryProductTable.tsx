import type { InventoryProduct } from '@/features/inventory/types/inventory-admin.type';
import InventoryStatusBadge from './InventoryStatusBadge';

interface Props {
  products: InventoryProduct[];
  onSelect: (product: InventoryProduct) => void;
}

const number = (value: number) =>
  new Intl.NumberFormat('vi-VN').format(value);

const money = (value: number | null) =>
  value === null
    ? '—'
    : new Intl.NumberFormat('vi-VN', {
        style: 'currency',
        currency: 'VND',
        maximumFractionDigits: 0,
      }).format(value);

export default function InventoryProductTable({
  products,
  onSelect,
}: Props) {
  return (
    <div data-admin-table-container className="min-w-0 w-full">
      <table data-admin-fit-table className="w-full table-fixed text-left text-xs">

        {/* Phân chia chiều rộng 8 cột */}
        <colgroup>
          <col className="w-[23%]" />
          <col className="w-[16%]" />
          <col className="w-[13%]" />
          <col className="w-[12%]" />
          <col className="w-[7%]" />
          <col className="w-[11%]" />
          <col className="w-[10%]" />
          <col className="w-[8%]" />
        </colgroup>

        <thead>
          <tr className="border-b border-stone-200 bg-[#f6f2e9] text-[10px] uppercase tracking-wide text-stone-500">
            <th className="px-3 py-3 font-semibold">
              Sản phẩm
            </th>

            <th className="px-3 py-3 font-semibold">
              Thương hiệu / danh mục
            </th>

            <th className="px-3 py-3 font-semibold">
              Dòng / bộ máy
            </th>

            <th className="px-3 py-3 text-right font-semibold">
              Giá bán từ
            </th>

            <th className="px-2 py-3 text-center font-semibold">
              Phiên bản
            </th>

            <th className="px-2 py-3 text-center font-semibold">
              Tồn kho
            </th>

            <th className="px-2 py-3 font-semibold">
              Tình trạng
            </th>

            <th className="px-2 py-3 text-center font-semibold">
              Thao tác
            </th>
          </tr>
        </thead>

        <tbody className="divide-y divide-stone-100">
          {products.map((product) => (
            <tr
              key={product.id}
              className="transition-colors hover:bg-[#fdfcf9]"
            >
              {/* Sản phẩm */}
              <td data-admin-cell="Sản phẩm" className="px-3 py-3.5 align-middle">
                <div className="flex min-w-0 items-center gap-3">

                  <div className="h-12 w-12 shrink-0 overflow-hidden rounded-md border border-stone-200 bg-[#f7f5f0]">
                    {product.imageUrl ? (
                      <img
                        src={product.imageUrl}
                        alt={product.name}
                        className="h-full w-full object-contain"
                      />
                    ) : (
                      <div className="grid h-full place-items-center text-stone-400">
                        ◈
                      </div>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <button
                      type="button"
                      onClick={() => onSelect(product)}
                      title={product.name}
                      className="block w-full truncate text-left text-xs font-semibold text-[#0f1f3d] hover:text-[#9a7b3c]"
                    >
                      {product.name}
                    </button>

                    <p
                      title={product.slug}
                      className="mt-1 truncate text-[10px] text-stone-400"
                    >
                      {product.slug}
                    </p>
                  </div>
                </div>
              </td>

              {/* Thương hiệu / danh mục */}
              <td data-admin-cell="Thương hiệu / danh mục" className="px-3 py-3.5 align-middle">
                <p
                  title={product.brandName ?? ''}
                  className="truncate font-semibold text-stone-700"
                >
                  {product.brandName ?? '—'}
                </p>

                <p
                  title={product.categories
                    .map((item) => item.name)
                    .join(', ')}
                  className="mt-1 line-clamp-2 break-words text-[10px] leading-4 text-stone-500"
                >
                  {product.categories
                    .map((item) => item.name)
                    .join(', ') || '—'}
                </p>
              </td>

              {/* Dòng / bộ máy */}
              <td data-admin-cell="Dòng / bộ máy" className="px-3 py-3.5 align-middle">
                <p
                  title={product.collectionName ?? ''}
                  className="truncate font-medium text-stone-700"
                >
                  {product.collectionName ?? '—'}
                </p>

                <p
                  title={product.movementName ?? ''}
                  className="mt-1 truncate text-[10px] text-stone-500"
                >
                  {product.movementName ?? '—'}
                </p>
              </td>

              {/* Giá bán */}
              <td data-admin-cell="Giá bán từ" className="whitespace-nowrap px-3 py-3.5 text-right align-middle">
                <span className="text-[11px] font-semibold text-[#0f1f3d]">
                  {money(product.minSalePrice)}
                </span>
              </td>

              {/* Số phiên bản */}
              <td data-admin-cell="Phiên bản" className="px-2 py-3.5 text-center align-middle">
                <span className="font-semibold text-[#0f1f3d]">
                  {number(product.totalVariants)}
                </span>
              </td>

              {/* Tồn kho */}
              <td data-admin-cell="Tồn kho" className="px-2 py-3.5 text-center align-middle">
                <p className="font-semibold text-[#0f1f3d]">
                  {number(product.totalStock)}
                </p>

                <p className="mt-1 whitespace-nowrap text-[10px] text-stone-500">
                  Khả dụng: {number(product.totalAvailable)}
                </p>

                <p className="mt-1 whitespace-nowrap text-[10px] text-amber-700">
                  Giữ chỗ: {number(product.totalReserved)}
                </p>
              </td>

              {/* Tình trạng */}
              <td data-admin-cell="Tình trạng" className="px-2 py-3.5 align-middle">
                <InventoryStatusBadge
                  status={product.stockStatus}
                />

                <p className="mt-1 text-[10px] leading-4 text-stone-400">
                  Sắp hết: {product.lowStockVariants}
                  {' · '}
                  Hết: {product.outOfStockVariants}
                </p>
              </td>

              {/* Thao tác */}
              <td data-admin-cell="Thao tác" className="px-2 py-3.5 text-center align-middle">
                <button
                  type="button"
                  onClick={() => onSelect(product)}
                  className="inline-flex items-center justify-center gap-1 whitespace-nowrap rounded-md border border-stone-200 px-2 py-2 text-[10px] font-semibold text-[#8a6a2d] transition-colors hover:border-[#a58a53] hover:bg-[#fbf8f2]"
                >
                  Chi tiết
                  <span aria-hidden="true">→</span>
                </button>
              </td>
            </tr>
          ))}

          {products.length === 0 && (
            <tr>
              <td
                colSpan={8}
                className="px-4 py-14 text-center text-stone-400"
              >
                Không tìm thấy sản phẩm phù hợp.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}