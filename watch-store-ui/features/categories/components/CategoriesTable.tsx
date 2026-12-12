import type { AdminCategory } from '@/features/categories/types/category.type';

export type Row = {
  c: AdminCategory;
  idx: string;
  level: 0 | 1;
  parentName?: string;
  kids: number;
  dim?: boolean;
};

type Props = {
  rows: Row[];
  collapsed: Set<number>;
  busy: boolean;
  onToggleOpen: (id: number) => void;
  onEdit: (c: AdminCategory) => void;
  onDelete: (c: AdminCategory) => void;
  onToggleStatus: (c: AdminCategory) => void;
};

const iconBtn =
  'flex h-8 w-8 items-center justify-center rounded border border-stone-200 text-xs hover:bg-stone-50 disabled:opacity-30';

export default function CategoriesTable({
  rows,
  collapsed,
  busy,
  onToggleOpen,
  onEdit,
  onDelete,
  onToggleStatus,
}: Props) {
  return (
    <div data-admin-table-container className="min-w-0 w-full">
      <table data-admin-fit-table className="w-full text-left text-xs">
        <thead>
          <tr className="border-b border-stone-200 bg-[#f6f2e9] text-[10px] uppercase tracking-wider text-stone-500">
            {[
              'Thứ tự',
              'Tên danh mục & đường dẫn',
              'Cấp danh mục',
              'Số sản phẩm',
              'Trạng thái',
              'Thao tác',
            ].map(h => (
              <th key={h} className="px-3 py-3 font-semibold">
                {h}
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          {rows.map(({ c, idx, level, parentName, kids, dim }) => {
            const active = c.status === 'ACTIVE';
            const isCollapsed = collapsed.has(c.id);

            return (
              <tr
                key={c.id}
                className={`border-b border-stone-100 align-middle ${
                  level ? 'bg-[#fcfaf5]' : ''
                } ${dim ? 'opacity-60' : ''}`}
              >
                <td data-admin-cell="Thứ tự" className="px-3 py-3 font-semibold text-stone-500">
                  {idx}
                </td>

                <td data-admin-cell="Danh mục" className={`px-3 py-3 ${level ? 'pl-8' : ''}`}>
                  <div className="flex items-center gap-2">
                    {level === 0 && kids > 0 ? (
                      <button
                        onClick={() => onToggleOpen(c.id)}
                        aria-expanded={!isCollapsed}
                        aria-label={
                          isCollapsed
                            ? 'Mở danh mục con'
                            : 'Thu gọn danh mục con'
                        }
                        className="w-4 text-stone-500"
                      >
                        {isCollapsed ? '▸' : '▾'}
                      </button>
                    ) : (
                      <span className="w-4 text-stone-300">
                        {level ? '└' : ''}
                      </span>
                    )}

                    <span>
                      <b
                        className={`block font-display ${
                          level ? 'text-sm' : 'text-base'
                        } text-[#0f1f3d]`}
                      >
                        {c.name}
                      </b>

                      <span className="text-[10px] text-stone-400">
                        /{c.slug}
                      </span>
                    </span>
                  </div>
                </td>

                <td data-admin-cell="Cấp danh mục" className="px-3 py-3">
                  <span className="rounded bg-[#efe9dc] px-2 py-1 text-[10px] text-stone-700">
                    {level === 0
                      ? 'Danh mục chính'
                      : `Thuộc: ${parentName}`}
                  </span>
                </td>

                <td data-admin-cell="Số sản phẩm"
                  className="whitespace-nowrap px-3 py-3 text-stone-400"
                  title="API chưa cung cấp số lượng sản phẩm"
                >
                  —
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

                <td data-admin-cell="Thao tác" className="px-3 py-3">
                  <div className="flex items-center gap-1.5">
                    <button
                      disabled={busy}
                      onClick={() => onEdit(c)}
                      aria-label={`Sửa ${c.name}`}
                      title="Sửa"
                      className={iconBtn}
                    >
                      ✎
                    </button>

                    <button
                      disabled={busy}
                      onClick={() => onToggleStatus(c)}
                      aria-label={
                        active ? 'Ẩn danh mục' : 'Hiện danh mục'
                      }
                      title={
                        active ? 'Ẩn khỏi website' : 'Hiện trên website'
                      }
                      className={iconBtn}
                    >
                      {active ? '◉' : '◌'}
                    </button>

                    <button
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

          {rows.length === 0 && (
            <tr>
              <td
                colSpan={6}
                className="px-3 py-14 text-center text-stone-400"
              >
                Không có danh mục phù hợp.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}