import Image from 'next/image';
import Link from 'next/link';
import { ImageOff } from 'lucide-react';
import type { RevenueReport } from '../types/revenue-report.type';
import { money, reportCount } from '../utils/revenue-display';

type Props = {
  products: RevenueReport['topProducts'];
};

const HEADINGS = [
  '#', 'Sản phẩm', 'Thương hiệu', 'Danh mục', 'SL bán',
  'Doanh thu (VND)', 'Giá vốn (VND)', 'Lợi nhuận (VND)',
];

const COLUMN_WIDTHS = [4, 29, 11, 16, 6, 12, 10, 12];
const cellClass = 'min-w-0 [overflow-wrap:anywhere] xl:px-2 xl:py-2';
const labelClass = 'mb-0.5 block text-[10px] font-normal text-stone-500 xl:hidden';

export default function RevenueTopProducts({ products }: Props) {
  return (
    <section className="min-w-0 overflow-hidden rounded-xl border border-stone-200 bg-white">
      <h2 className="border-b border-stone-200 px-4 py-4 font-display text-xl text-[#0f1f3d] sm:px-5">
        Top sản phẩm bán chạy
      </h2>

      <table className="block w-full table-fixed text-left text-xs xl:table">
        <colgroup className="hidden xl:table-column-group">
          {COLUMN_WIDTHS.map((width, index) => <col key={HEADINGS[index]} style={{ width: width + '%' }} />)}
        </colgroup>
        <thead className="sr-only xl:not-sr-only xl:table-header-group">
          <tr className="border-b border-stone-200 bg-[#f6f2e9] text-[10px] uppercase tracking-wider text-stone-500">
            {HEADINGS.map((heading, index) => (
              <th key={heading} scope="col"
                className={`px-2 py-2.5 font-semibold [overflow-wrap:anywhere] ${index >= 4 ? 'text-right' : ''}`}>
                {heading}
              </th>
            ))}
          </tr>
        </thead>

        <tbody className="block xl:table-row-group">
          {products.map((row, index) => (
            <tr key={row.variantId} className="grid grid-cols-2 gap-x-3 gap-y-2 border-b border-stone-100 p-3 align-middle last:border-0 hover:bg-[#fbf8f2] sm:grid-cols-4 xl:table-row xl:p-0">
              <td className="hidden px-2 py-2 text-stone-500 xl:table-cell">{index + 1}</td>

              <th scope="row" className={cellClass + " col-span-2 text-left sm:col-span-4"}>
                <div className="flex min-w-0 items-center gap-2">
                  <div className="grid size-9 shrink-0 place-items-center overflow-hidden rounded bg-stone-100 text-stone-400">
                    {row.imageUrl ? (
                      <Image src={row.imageUrl} alt="" width={36} height={36} unoptimized
                        className="size-full object-cover" />
                    ) : <ImageOff size={16} aria-hidden="true" />}
                  </div>
                  <div className="min-w-0">
                    {row.productSlug ? (
                      <Link href={'/products/' + encodeURIComponent(row.productSlug)}
                        className="block font-display text-sm leading-snug text-[#0f1f3d] hover:text-[#8a6a2d] hover:underline focus-visible:outline-[#8a6a2d]">
                        {row.productName}
                      </Link>
                    ) : (
                      <span className="block font-display text-sm leading-snug text-[#0f1f3d]">{row.productName}</span>
                    )}
                    <div className="mt-0.5 flex flex-wrap gap-x-2 gap-y-0.5 text-[10px] font-normal text-stone-500">
                      <span>SKU: {row.sku}</span>
                      {row.productSlug && <span>Slug: {row.productSlug}</span>}
                    </div>
                  </div>
                </div>
              </th>

              <td className={cellClass + " text-stone-700"}>
                <span className={labelClass}>Thương hiệu</span>{row.brandName || '—'}
              </td>
              <td className={cellClass + " text-stone-600"}>
                <span className={labelClass}>Danh mục</span>
                {row.categoryNames?.length ? (
                  <ul className="flex min-w-0 flex-wrap gap-1">
                    {row.categoryNames.map(name => (
                      <li key={name} className="max-w-full rounded bg-[#f6f2e9] px-1.5 py-0.5 text-[10px] [overflow-wrap:anywhere]">{name}</li>
                    ))}
                  </ul>
                ) : '—'}
              </td>
              <td className={cellClass + " xl:text-right font-medium tabular-nums text-stone-700"}>
                <span className={labelClass}>SL bán</span>
                {reportCount.format(row.quantitySold)}
              </td>
              <td className={cellClass + " xl:text-right font-semibold tabular-nums text-[#0f1f3d]"}>
                <span className={labelClass}>Doanh thu (VND)</span>
                {money(row.netRevenue)}
              </td>
              <td className={cellClass + " xl:text-right tabular-nums text-stone-600"}>
                <span className={labelClass}>Giá vốn (VND)</span>
                {money(row.costOfGoodsSold)}
              </td>
              <td className={cellClass + " xl:text-right font-semibold tabular-nums text-[#0f1f3d]"}>
                <span className={labelClass}>Lợi nhuận (VND)</span>
                {money(row.grossProfit)}
              </td>
            </tr>
          ))}

          {products.length === 0 && (
            <tr className="block xl:table-row">
              <td colSpan={HEADINGS.length} className="block px-3 py-14 xl:table-cell text-center text-stone-400">
                Chưa có sản phẩm bán trong kỳ.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </section>
  );
}