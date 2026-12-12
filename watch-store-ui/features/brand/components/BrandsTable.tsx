
import type { Brand } from '../types/brand.type';

export type SortOrder = 'asc' | 'desc';

type Props = {
  brands: Brand[];
  startIndex: number;
  total: number;
  sortOrder: SortOrder;
  busy: boolean;
  onSort: () => void;
  onEdit: (brand: Brand) => void;
  onDelete: (brand: Brand) => void;
  onToggleStatus: (brand: Brand) => void;
};

const iconBtn =
  'flex h-8 w-8 items-center justify-center rounded border border-stone-200 text-xs hover:bg-stone-50 disabled:opacity-30';

export default function BrandsTable({
  brands,
  startIndex,
  total,
  sortOrder,
  busy,
  onSort,
  onEdit,
  onDelete,
  onToggleStatus,
}: Props) {
  return (
    <div data-admin-table-container className="min-w-0 w-full">
      <table data-admin-fit-table className="w-full text-left text-xs">
        <thead>
          <tr className="border-b border-stone-200 bg-[#f6f2e9] text-[10px] uppercase tracking-wider text-stone-500">
            <th className="px-3 py-3 font-semibold">
              <button
                type="button"
                onClick={onSort}
                aria-label={
                  sortOrder === 'asc'
                    ? 'Sắp xếp thứ tự giảm dần'
                    : 'Sắp xếp thứ tự tăng dần'
                }
                title="Nhấn để đảo thứ tự"
                className="inline-flex items-center gap-1.5 hover:text-[#0f1f3d]"
              >
                STT
                <span className="text-sm text-[#9a7b3c]">
                  {sortOrder === 'asc' ? '↑' : '↓'}
                </span>
              </button>
            </th>

            {[
              'Thương hiệu & đường dẫn',
              'Quốc gia',
              'Trạng thái',
              'Mô tả',
              'Thao tác',
            ].map(h => (
              <th key={h} className="px-3 py-3 font-semibold">
                {h}
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          {brands.map((brand, index) => {
            const active = brand.status === 'ACTIVE';

            const number =
              sortOrder === 'asc'
                ? startIndex + index + 1
                : total - startIndex - index;

            return (
              <tr
                key={brand.id}
                className="border-b border-stone-100 align-middle hover:bg-[#fcfaf5]"
              >
                <td data-admin-cell="Thứ tự" className="px-3 py-3 font-semibold text-stone-500">
                  {String(number).padStart(2, '0')}
                </td>

                <td data-admin-cell="Thương hiệu" className="px-3 py-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded bg-[#f6f2e9]">
                      {brand.logo ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={brand.logo}
                          alt={`Logo ${brand.name}`}
                          className="h-full w-full object-contain p-1"
                        />
                      ) : (
                        <span className="font-display text-lg text-stone-400">
                          {brand.name.charAt(0).toUpperCase()}
                        </span>
                      )}
                    </div>

                    <div className="min-w-0">
                      <b className="block font-display text-base text-[#0f1f3d]">
                        {brand.name}
                      </b>

                      <span className="text-[10px] text-stone-400">
                        /{brand.slug}
                      </span>
                    </div>
                  </div>
                </td>

                <td data-admin-cell="Quốc gia" className="px-3 py-3">
                  <span className="rounded bg-[#efe9dc] px-2 py-1 text-[10px] text-stone-700">
                    {brand.country || '—'}
                  </span>
                </td>

                <td data-admin-cell="Trạng thái" className="px-3 py-3">
                  <span
                    className={`rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase ${
                      active
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-stone-200 text-stone-600'
                    }`}
                  >
                    ● {active ? 'Đang hiển thị' : 'Tạm ẩn'}
                  </span>
                </td>

                <td data-admin-cell="Mô tả" className="max-w-[220px] px-3 py-3 text-stone-500">
                  <p className="line-clamp-2">
                    {brand.description || '—'}
                  </p>
                </td>

                <td data-admin-cell="Thao tác" className="px-3 py-3">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => onEdit(brand)}
                      aria-label={`Sửa ${brand.name}`}
                      title="Sửa"
                      className={iconBtn}
                    >
                      ✎
                    </button>

                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => onToggleStatus(brand)}
                      aria-label={
                        active
                          ? `Ẩn thương hiệu ${brand.name}`
                          : `Hiện thương hiệu ${brand.name}`
                      }
                      title={
                        active
                          ? 'Ẩn khỏi website'
                          : 'Hiện trên website'
                      }
                      className={iconBtn}
                    >
                      {active ? '◉' : '◌'}
                    </button>

                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => onDelete(brand)}
                      aria-label={`Xóa ${brand.name}`}
                      title="Xóa"
                      className={`${iconBtn} text-red-600 hover:bg-red-50`}
                    >
                      ✕
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}

          {brands.length === 0 && (
            <tr>
              <td
                colSpan={6}
                className="px-3 py-14 text-center text-stone-400"
              >
                Không có thương hiệu phù hợp.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
