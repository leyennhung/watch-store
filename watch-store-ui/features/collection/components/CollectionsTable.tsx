
import type { AdminCollection } from '../types/collection.type';

export type SortOrder = 'asc' | 'desc';

type Props = {
  collections: AdminCollection[];
  startIndex?: number;
  total: number;
  sortOrder: SortOrder;
  busy: boolean;
  onSort: () => void;
  onEdit: (collection: AdminCollection) => void;
  onDelete: (collection: AdminCollection) => void;
  onToggleStatus: (collection: AdminCollection) => void;
};

const iconBtn =
  'flex h-8 w-8 items-center justify-center rounded border border-stone-200 text-xs hover:bg-stone-50 disabled:opacity-30';

export default function CollectionsTable({
  collections,
  startIndex = 0,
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
            {/* STT SORT */}
            <th
              scope="col"
              aria-sort={
                sortOrder === 'asc'
                  ? 'ascending'
                  : 'descending'
              }
              className="px-3 py-3 font-semibold"
            >
              <button
                type="button"
                onClick={onSort}
                title="Nhấn để đảo thứ tự"
                aria-label={
                  sortOrder === 'asc'
                    ? 'Sắp xếp thứ tự giảm dần'
                    : 'Sắp xếp thứ tự tăng dần'
                }
                className="inline-flex items-center gap-1.5 hover:text-[#0f1f3d]"
              >
                STT

                <span className="text-sm text-[#9a7b3c]">
                  {sortOrder === 'asc' ? '↑' : '↓'}
                </span>
              </button>
            </th>

            {[
              'Bộ sưu tập & đường dẫn',
              'Thương hiệu',
              'Trạng thái',
              'Cập nhật',
              'Thao tác',
            ].map(h => (
              <th key={h} className="px-3 py-3 font-semibold">
                {h}
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          {collections.map((c, index) => {
            const active = c.status === 'ACTIVE';

            const number =
              sortOrder === 'asc'
                ? startIndex + index + 1
                : total - startIndex - index;

            return (
              <tr
                key={c.id}
                className="border-b border-stone-100 align-middle hover:bg-[#fcfaf5]"
              >
                {/* STT */}
                <td data-admin-cell="Thứ tự" className="px-3 py-3 font-semibold text-stone-500">
                  {String(number).padStart(2, '0')}
                </td>

                {/* COLLECTION */}
                <td data-admin-cell="Bộ sưu tập" className="px-3 py-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded bg-[#f6f2e9]">
                      {c.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={c.image}
                          alt={c.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <span className="text-lg text-stone-300">
                          ◇
                        </span>
                      )}
                    </div>

                    <div className="min-w-0">
                      <b className="block font-display text-base text-[#0f1f3d]">
                        {c.name}
                      </b>

                      <span className="text-[10px] text-stone-400">
                        /{c.slug}
                      </span>
                    </div>
                  </div>
                </td>

                {/* BRAND */}
                <td data-admin-cell="Thương hiệu" className="px-3 py-3">
                  <span className="rounded bg-[#efe9dc] px-2 py-1 text-[10px] text-stone-700">
                    {c.brandName}
                  </span>
                </td>

                {/* STATUS */}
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

                {/* UPDATED AT */}
                <td data-admin-cell="Cập nhật" className="whitespace-nowrap px-3 py-3 text-stone-500">
                  {c.updatedAt
                    ? new Date(c.updatedAt).toLocaleDateString('vi-VN')
                    : '—'}
                </td>

                {/* ACTIONS */}
                <td data-admin-cell="Thao tác" className="px-3 py-3">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => onEdit(c)}
                      aria-label={`Sửa ${c.name}`}
                      title="Sửa"
                      className={iconBtn}
                    >
                      ✎
                    </button>

                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => onToggleStatus(c)}
                      aria-label={
                        active
                          ? `Ẩn bộ sưu tập ${c.name}`
                          : `Hiện bộ sưu tập ${c.name}`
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
                      onClick={() => onDelete(c)}
                      aria-label={`Xóa ${c.name}`}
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

          {collections.length === 0 && (
            <tr>
              <td
                colSpan={6}
                className="px-3 py-14 text-center text-stone-400"
              >
                Không có bộ sưu tập phù hợp.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
