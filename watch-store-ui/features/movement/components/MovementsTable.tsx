
import type { AdminMovement } from '../types/movement.type';
import { MOVEMENT_TYPE_LABELS } from '../utils/movement-options';

export type SortOrder = 'asc' | 'desc';

type Props = {
  movements: AdminMovement[];
  startIndex?: number;
  total: number;
  sortOrder: SortOrder;
  busy: boolean;
  onSort: () => void;
  onEdit: (movement: AdminMovement) => void;
  onDelete: (movement: AdminMovement) => void;
};

const iconBtn =
  'flex h-8 w-8 items-center justify-center rounded border border-stone-200 text-xs hover:bg-stone-50 disabled:opacity-30';

export default function MovementsTable({
  movements,
  startIndex = 0,
  total,
  sortOrder,
  busy,
  onSort,
  onEdit,
  onDelete,
}: Props) {
  return (
    <div data-admin-table-container className="min-w-0 w-full">
      <table data-admin-fit-table className="w-full text-left text-xs">
        <thead>
          <tr className="border-b border-stone-200 bg-[#f6f2e9] text-[10px] uppercase tracking-wider text-stone-500">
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
                title="Nhấn để đảo thứ tự ID"
                aria-label={
                  sortOrder === 'asc'
                    ? 'Sắp xếp ID giảm dần'
                    : 'Sắp xếp ID tăng dần'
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
              'Bộ máy',
              'Loại bộ máy',
              'Nhà sản xuất',
              'Trữ cót',
              'Chân kính',
              'Tần số',
              'Thao tác',
            ].map(header => (
              <th
                key={header}
                scope="col"
                className="px-3 py-3 font-semibold"
              >
                {header}
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          {movements.map((movement, index) => {
            const number =
              sortOrder === 'asc'
                ? startIndex + index + 1
                : total - startIndex - index;

            return (
              <tr
                key={movement.id}
                className="border-b border-stone-100 align-middle hover:bg-[#fcfaf5]"
              >
                <td data-admin-cell="Thứ tự" className="px-3 py-3 font-semibold text-stone-500">
                  {String(number).padStart(2, '0')}
                </td>

                <td data-admin-cell="Bộ máy" className="px-3 py-3">
                  <div className="min-w-0">
                    <b className="block font-display text-base text-[#0f1f3d]">
                      {movement.name}
                    </b>

                    <span className="text-[10px] text-stone-400">
                      ID: {movement.id}
                    </span>

                    {movement.description && (
                      <p
                        title={movement.description}
                        className="mt-1 max-w-[220px] truncate text-[11px] text-stone-500"
                      >
                        {movement.description}
                      </p>
                    )}
                  </div>
                </td>

                <td data-admin-cell="Loại bộ máy" className="px-3 py-3">
                  <span className="inline-block whitespace-nowrap rounded bg-amber-100 px-2.5 py-1 text-[10px] font-semibold text-amber-800">
                    {MOVEMENT_TYPE_LABELS[movement.type]}
                  </span>
                </td>

                <td data-admin-cell="Nhà sản xuất" className="px-3 py-3">
                  <span className="rounded bg-[#efe9dc] px-2 py-1 text-[10px] text-stone-700">
                    {movement.manufacturer || '—'}
                  </span>
                </td>

                <td data-admin-cell="Trữ cót" className="whitespace-nowrap px-3 py-3 text-stone-600">
                  {movement.powerReserve != null
                    ? `${movement.powerReserve} giờ`
                    : '—'}
                </td>

                <td data-admin-cell="Chân kính" className="px-3 py-3 text-stone-600">
                  {movement.jewelCount ?? '—'}
                </td>

                <td data-admin-cell="Tần số" className="whitespace-nowrap px-3 py-3 text-stone-600">
                  {movement.frequency != null
                    ? `${movement.frequency.toLocaleString('vi-VN')} vph`
                    : '—'}
                </td>

                <td data-admin-cell="Thao tác" className="px-3 py-3">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => onEdit(movement)}
                      aria-label={`Sửa ${movement.name}`}
                      title="Sửa"
                      className={iconBtn}
                    >
                      ✎
                    </button>

                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => onDelete(movement)}
                      aria-label={`Xóa ${movement.name}`}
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

          {movements.length === 0 && (
            <tr>
              <td
                colSpan={8}
                className="px-3 py-14 text-center text-stone-400"
              >
                Không có bộ máy phù hợp.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
