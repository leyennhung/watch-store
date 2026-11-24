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
    <div className="overflow-x-auto">
      <table className="w-full min-w-[1100px] text-left text-xs">
        <thead>
          <tr className="border-b border-stone-200 bg-[#f6f2e9] text-[10px] uppercase tracking-wider text-stone-500">
            <th className="px-4 py-3">Phiên bản / SKU</th>
            <th className="px-3 py-3">Thông tin</th>
            <th className="px-3 py-3 text-right">Giá bán</th>
            <th className="px-3 py-3 text-right">Giá vốn BQ</th>
            <th className="px-3 py-3 text-center">Tồn thực tế</th>
            <th className="px-3 py-3 text-center">Giữ chỗ</th>
            <th className="px-3 py-3 text-center">Khả dụng</th>
            <th className="px-3 py-3 text-center">Ngưỡng</th>
            {/* <th className="px-3 py-3">Vị trí kho</th> */}
            <th className="px-3 py-3">Tình trạng</th>
          </tr>
        </thead>

        <tbody className="divide-y divide-stone-100">
          {variants.map((variant) => (
            <tr key={variant.variantId} className="hover:bg-[#fdfcf9]">
              <td className="px-4 py-4">
                <div className="flex min-w-[200px] items-center gap-3">
                  <div className="h-12 w-12 shrink-0 overflow-hidden rounded border border-stone-200 bg-[#f7f5f0]">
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

                  <div>
                    <p className="font-semibold text-[#0f1f3d]">
                      {variant.variantName}
                    </p>
                    <p className="mt-1 text-[10px] text-stone-500">
                      SKU: {variant.sku}
                    </p>
                  </div>
                </div>
              </td>

              <td className="px-3 py-4">
                <div className="flex max-w-[180px] flex-wrap gap-1">
                  {variant.attributes.length ? (
                    variant.attributes.map((attribute, index) => (
                      <span
                        key={`${attribute.attributeName}-${index}`}
                        className="rounded bg-[#f6f2e9] px-2 py-1 text-[10px] text-stone-600"
                      >
                        {attribute.attributeName}: {attribute.attributeValue}
                      </span>
                    ))
                  ) : (
                    <span className="text-stone-400">—</span>
                  )}
                </div>
              </td>

              <td className="whitespace-nowrap px-3 py-4 text-right">
                <p className="font-semibold">
                  {money(variant.salePrice)}
                </p>
                {variant.originalPrice !== null && (
                  <p className="mt-1 text-[10px] text-stone-400">
                    Niêm yết: {money(variant.originalPrice)}
                  </p>
                )}
              </td>

              <td className="whitespace-nowrap px-3 py-4 text-right">
                {money(variant.averageCost)}
              </td>

              <td className="px-3 py-4 text-center font-semibold">
                {number(variant.stockQuantity)}
              </td>

              <td className="px-3 py-4 text-center text-amber-700">
                {number(variant.reservedQuantity)}
              </td>

              <td className="px-3 py-4 text-center">
                <span className="font-semibold text-[#0f1f3d]">
                  {number(variant.availableQuantity)}
                </span>
              </td>

              <td className="px-3 py-4 text-center">
                {number(variant.minStock)}
              </td>

              {/* <td className="px-3 py-4">
                {variant.location ? (
                  <span className="rounded bg-[#efe9dc] px-2 py-1 text-[10px]">
                    {variant.location}
                  </span>
                ) : (
                  <span className="text-stone-400">Chưa gán</span>
                )}
              </td> */}

              <td className="px-3 py-4">
                <InventoryStatusBadge status={variant.stockStatus} />
              </td>
            </tr>
          ))}

          {variants.length === 0 && (
            <tr>
              <td colSpan={10} className="px-4 py-14 text-center text-stone-400">
                Không tìm thấy phiên bản phù hợp.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}