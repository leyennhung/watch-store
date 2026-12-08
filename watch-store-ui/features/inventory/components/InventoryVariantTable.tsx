import type { InventoryVariant } from '@/features/inventory/types/inventory-admin.type';
import InventoryStatusBadge from './InventoryStatusBadge';

interface Props {
  variants: InventoryVariant[];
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

export default function InventoryVariantTable({
  variants,
}: Props) {
  return (
    <table className="block w-full table-fixed text-left text-xs xl:table">
      <colgroup className="hidden xl:table-column-group">
        <col className="w-[22%]" />
        <col className="w-[16%]" />
        <col className="w-[12%]" />
        <col className="w-[10%]" />
        <col className="w-[8%]" />
        <col className="w-[8%]" />
        <col className="w-[8%]" />
        <col className="w-[6%]" />
        <col className="w-[10%]" />
      </colgroup>
      <thead className="sr-only xl:not-sr-only xl:table-header-group">
        <tr className="border-b border-stone-200 bg-[#f6f2e9] text-[10px] uppercase tracking-wider text-stone-500">
          <th scope="col" className="px-4 py-3">Phiên bản / SKU</th>
          <th scope="col" className="px-3 py-3">Thông tin</th>
          <th scope="col" className="px-3 py-3 text-right">Giá bán</th>
          <th scope="col" className="px-3 py-3 text-right">Giá vốn BQ</th>
          <th scope="col" className="px-3 py-3 text-center">Tồn thực tế</th>
          <th scope="col" className="px-3 py-3 text-center">Giữ chỗ</th>
          <th scope="col" className="px-3 py-3 text-center">Khả dụng</th>
          <th scope="col" className="px-3 py-3 text-center">Ngưỡng</th>
          <th scope="col" className="px-3 py-3">Tình trạng</th>
        </tr>
      </thead>

      <tbody className="block divide-y divide-stone-100 xl:table-row-group">
        {variants.map((variant) => (
          <tr key={variant.variantId} className="grid grid-cols-2 gap-3 p-4 hover:bg-[#fdfcf9] sm:grid-cols-4 xl:table-row xl:p-0">
            <th scope="row" className="col-span-2 min-w-0 text-left font-normal xl:px-3 xl:py-4">
              <div className="flex min-w-0 items-center gap-2">
                <div className="size-9 shrink-0 overflow-hidden rounded border border-stone-200 bg-[#f7f5f0]">
                  {variant.imageUrl ? (
                    <img
                      src={variant.imageUrl}
                      alt={variant.variantName}
                      className="h-full w-full object-contain"
                    />
                  ) : (
                    <div className="grid h-full place-items-center text-stone-400">
                      ◈
                    </div>
                  )}
                </div>

                <div className="min-w-0 [overflow-wrap:anywhere]">
                  <p className="font-semibold text-[#0f1f3d]">
                    {variant.variantName}
                  </p>
                  <p className="mt-1 text-[10px] text-stone-500">
                    SKU: {variant.sku}
                  </p>
                </div>
              </div>
            </th>

            <td className="col-span-2 min-w-0 xl:px-2 xl:py-4">
              <div className="flex min-w-0 flex-wrap gap-1">
                {variant.attributes.length ? (
                  variant.attributes.map((attribute, index) => (
                    <span
                      key={`${attribute.attributeName}-${index}`}
                      className="max-w-full rounded bg-[#f6f2e9] px-1.5 py-1 text-[10px] text-stone-600 [overflow-wrap:anywhere]"
                    >
                      {attribute.attributeName}: {attribute.attributeValue}
                    </span>
                  ))
                ) : (
                  <span className="text-stone-400">—</span>
                )}
              </div>
            </td>

            <td className="min-w-0 [overflow-wrap:anywhere] xl:px-2 xl:py-4 xl:text-right">
              <span className="block font-normal text-stone-500 xl:hidden">Giá bán</span>
              <p className="font-semibold">
                {money(variant.salePrice)}
              </p>
              {variant.originalPrice !== null && (
                <p className="mt-1 text-[10px] text-stone-400">
                  Niêm yết: {money(variant.originalPrice)}
                </p>
              )}
            </td>

            <td className="min-w-0 [overflow-wrap:anywhere] xl:px-2 xl:py-4 xl:text-right">
              <span className="block text-stone-500 xl:hidden">Giá vốn BQ</span>
              {money(variant.averageCost)}
            </td>

            <td className="min-w-0 font-semibold [overflow-wrap:anywhere] xl:px-2 xl:py-4 xl:text-center">
              <span className="block font-normal text-stone-500 xl:hidden">Tồn thực tế</span>
              {number(variant.stockQuantity)}
            </td>

            <td className="min-w-0 text-amber-700 [overflow-wrap:anywhere] xl:px-2 xl:py-4 xl:text-center">
              <span className="block text-stone-500 xl:hidden">Giữ chỗ</span>
              {number(variant.reservedQuantity)}
            </td>

            <td className="min-w-0 [overflow-wrap:anywhere] xl:px-2 xl:py-4 xl:text-center">
              <span className="block text-stone-500 xl:hidden">Khả dụng</span>
              <span className="font-semibold text-[#0f1f3d]">
                {number(variant.availableQuantity)}
              </span>
            </td>

            <td className="min-w-0 [overflow-wrap:anywhere] xl:px-2 xl:py-4 xl:text-center">
              <span className="block text-stone-500 xl:hidden">Ngưỡng</span>
              {number(variant.minStock)}
            </td>

            <td className="col-span-2 xl:px-2 xl:py-4">
              <InventoryStatusBadge status={variant.stockStatus} />
            </td>
          </tr>
        ))}

        {variants.length === 0 && (
          <tr className="block xl:table-row">
            <td colSpan={9} className="block px-4 py-14 xl:table-cell text-center text-stone-400">
              Không tìm thấy phiên bản phù hợp.
            </td>
          </tr>
        )}
      </tbody>
    </table>
  );
}