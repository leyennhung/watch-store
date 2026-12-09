'use client';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { categoryService } from '@/features/categories/services/category.service';
import type {AdminCategory, AdminCategoryRequest, CategoryStatus,} from '@/features/categories/types/category.type';
import CategoryStats from './CategoryStats';
import CategoriesTable, { type Row } from './CategoriesTable';
import CategoryFormDialog from './CategoryFormDialog';

const PAGE = 10;
const norm = (s: string) =>
  s.toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd');

type Dialog =
  | { mode: 'create' | 'edit'; cat?: AdminCategory }
  | null;

type LevelFilter = 'all' | 'root' | 'child';
type StatusFilter = 'all' | CategoryStatus;

export default function CategoriesView() {
  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleteError, setDeleteError] = useState('');
  const [q, setQ] = useState('');
  const [level, setLevel] = useState<LevelFilter>('all');
  const [status, setStatus] = useState<StatusFilter>('all');

  const [collapsed, setCollapsed] = useState<Set<number>>(new Set());
  const [page, setPage] = useState(1);

  const [dialog, setDialog] = useState<Dialog>(null);
  const [toDelete, setToDelete] = useState<AdminCategory | null>(null);

  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);


// Gọi api
  const loadCategories = useCallback(async () => {
    const data = await categoryService.getAllCategories();
    setCategories(data);
  }, []);

  useEffect(() => {
    let active = true;

    categoryService
      .getAllCategories()
      .then(data => {
        if (active) setCategories(data);
      })
      .catch(err => {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : 'Không thể tải danh sách danh mục.'
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  // Build tree
  const tree = useMemo(() => {
    const byParent = new Map<number, AdminCategory[]>();

    for (const c of categories) {
      if (c.parentId === null) continue;

      const kids = byParent.get(c.parentId) ?? [];
      kids.push(c);
      byParent.set(c.parentId, kids);
    }

    const roots = categories.filter(
      c => c.parentId === null ||
        !categories.some(p => p.id === c.parentId)
    );

    return roots.map(root => ({
      root,
      kids: byParent.get(root.id) ?? [],
    }));
  }, [categories]);


// filter
  const filtering =!!q.trim() || level !== 'all' || status !== 'all';

  const groups = useMemo(() => {
    const tokens = norm(q).split(/\s+/).filter(Boolean);

    const match = (c: AdminCategory) => {
      const hay = norm(`${c.name} ${c.slug}`);

      if (tokens.length && !tokens.every(t => hay.includes(t))) {
        return false;
      }

      if (level === 'root' && c.parentId !== null) return false;
      if (level === 'child' && c.parentId === null) return false;

      return status === 'all' || c.status === status;
    };

    return tree
      .map(({ root, kids }, ri) => {
        const rows: Row[] = [];

        const kidRows: Row[] = kids.map((c, ki) => ({
          c,
          idx: `${ri + 1}.${ki + 1}`,
          level: 1,
          parentName: root.name,
          kids: 0,
        }));

        const shownKids = filtering
          ? kidRows.filter(r => match(r.c))
          : kidRows;

        const rootMatch = !filtering || match(root);

        if (rootMatch || shownKids.length) {
          rows.push({
            c: root,
            idx: String(ri + 1).padStart(2, '0'),
            level: 0,
            kids: kids.length,
            dim: !rootMatch,
          });
        }

        if (filtering || !collapsed.has(root.id)) {
          rows.push(...shownKids);
        }

        return rows;
      })
      .filter(group => group.length > 0);
  }, [tree, q, level, status, collapsed, filtering]);

  
// Phân trang
  const pages = Math.max(1, Math.ceil(groups.length / PAGE));
  const cur = Math.min(page, pages);

  const shownGroups = groups.slice(
    (cur - 1) * PAGE,
    cur * PAGE
  );

  const rows = shownGroups.flat();

  const parentsWithKids = tree
    .filter(t => t.kids.length > 0)
    .map(t => t.root.id);

  
// Action
  function toggleOpen(id: number) {
    setCollapsed(prev => {
      const next = new Set(prev);

      if (next.has(id)) next.delete(id);
      else next.add(id);

      return next;
    });
  }

  function toggleAll() {
    setCollapsed(prev =>
      parentsWithKids.every(id => prev.has(id))
        ? new Set()
        : new Set(parentsWithKids)
    );
  }

  function reset() {
    setQ('');
    setLevel('all');
    setStatus('all');
    setPage(1);
  }

  async function run(
    action: () => Promise<unknown>,
    successMessage: string
  ) {
    if (busy) return false;

    setBusy(true);
    setError('');

    try {
      await action();
      await loadCategories();

      setNotice(successMessage);
      return true;
    } catch (err) {
      setNotice(
        err instanceof Error
          ? err.message
          : 'Thao tác không thành công.'
      );
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function toggleStatus(c: AdminCategory) {
    const nextStatus: CategoryStatus =
      c.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';

    const payload: AdminCategoryRequest = {
      name: c.name,
      slug: c.slug,
      description: c.description,
      parentId: c.parentId,
      status: nextStatus,
    };

    await run(
      () => categoryService.updateCategory(c.id, payload),
      nextStatus === 'ACTIVE'
        ? `Đã hiện “${c.name}”.`
        : `Đã ẩn “${c.name}”.`
    );
  }

  const delKids = toDelete
    ? categories.filter(c => c.parentId === toDelete.id).length
    : 0;

  async function confirmDelete() {
  if (!toDelete || delKids > 0 || busy) return;

  setDeleteError('');
  setBusy(true);

  try {
    await categoryService.deleteCategory(toDelete.id);
    await loadCategories();

    setNotice(`Đã xóa danh mục “${toDelete.name}”.`);
    setToDelete(null);
  } catch (err) {
    setDeleteError(
      err instanceof Error
        ? err.message
        : 'Không thể xóa danh mục.'
    );
  } finally {
    setBusy(false);
  }
}


// Export csv
  function exportCsv() {
    const byId = new Map(categories.map(c => [c.id, c]));

    const data = [
      ['Thứ tự', 'Tên', 'Slug', 'Danh mục cha', 'Mô tả', 'Trạng thái'],
      ...tree.flatMap(({ root, kids }, ri) =>
        [root, ...kids].map((c, i) => [
          i === 0 ? String(ri + 1) : `${ri + 1}.${i}`,
          c.name,
          c.slug,
          c.parentId !== null
            ? byId.get(c.parentId)?.name ?? ''
            : '',
          c.description ?? '',
          c.status,
        ])
      ),
    ];

    const csv =
      '\uFEFF' +
      data
        .map(row =>
          row.map(value => `"${value.replace(/"/g, '""')}"`).join(',')
        )
        .join('\r\n');

    const url = URL.createObjectURL(
      new Blob([csv], { type: 'text/csv;charset=utf-8' })
    );

    const a = document.createElement('a');
    a.href = url;
    a.download = 'danh-muc.csv';
    a.click();

    URL.revokeObjectURL(url);
  }

  const sel =
    'rounded border border-stone-300 bg-white px-3 py-2.5 text-xs outline-none focus:border-[#9a7b3c]';

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* HEADER */}
      <div>
        <p className="text-[11px] text-stone-500">
          ADMIN / SẢN PHẨM &amp; KHO HÀNG /{' '}
          <b className="text-[#9a7b3c]">QUẢN LÝ DANH MỤC</b>
        </p>

        <span className="mt-3 inline-block rounded border border-stone-200 bg-white px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#9a7b3c]">
          Danh mục sản phẩm
        </span>

        <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl text-[#0f1f3d] md:text-4xl">
              Quản Lý Danh Mục Sản Phẩm
            </h1>

            <p className="mt-3 max-w-md text-sm text-stone-500">
              Tổ chức, phân loại và quản lý cấu trúc hiển thị danh mục đồng hồ trên website HORLOGE Genève.
            </p>
          </div>

          <div className="flex flex-wrap gap-2 text-[11px] font-semibold uppercase tracking-wider">
            <button
              onClick={exportCsv}
              disabled={loading || !!error}
              className="rounded border border-stone-300 bg-white px-4 py-2.5 disabled:opacity-50"
            >
              ↧ Xuất file (CSV)
            </button>

            <button
              onClick={() => setDialog({ mode: 'create' })}
              className="rounded bg-[#e6b457] px-4 py-2.5 text-[#0f1f3d]"
            >
              + Thêm danh mục mới
            </button>
          </div>
        </div>
      </div>

      {/* NOTIFICATION */}
      {notice && (
        <p
          role="status"
          className="flex items-center justify-between rounded-lg border border-stone-200 bg-white px-4 py-2.5 text-xs text-stone-700"
        >
          {notice}

          <button
            onClick={() => setNotice('')}
            aria-label="Đóng"
            className="ml-4"
          >
            ✕
          </button>
        </p>
      )}

      {/* STATS */}
      <CategoryStats categories={categories} />

      {/* FILTERS */}
      <section className="rounded-xl border border-stone-200 bg-white p-4">
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex min-w-[220px] flex-1 items-center gap-2 rounded border border-stone-300 px-3 py-2.5 text-xs">
            <span className="text-stone-400">⌕</span>

            <input
              value={q}
              onChange={e => {
                setQ(e.target.value);
                setPage(1);
              }}
              placeholder="Tìm theo tên danh mục, đường dẫn URL (slug)…"
              aria-label="Tìm danh mục"
              className="w-full outline-none"
            />
          </label>

          <select
            aria-label="Cấp bậc"
            value={level}
            onChange={e => {
              setLevel(e.target.value as LevelFilter);
              setPage(1);
            }}
            className={sel}
          >
            <option value="all">Tất cả cấp bậc</option>
            <option value="root">Danh mục chính</option>
            <option value="child">Danh mục con</option>
          </select>

          <select
            aria-label="Trạng thái"
            value={status}
            onChange={e => {
              setStatus(e.target.value as StatusFilter);
              setPage(1);
            }}
            className={sel}
          >
            <option value="all">Tất cả trạng thái</option>
            <option value="ACTIVE">Đang hiển thị</option>
            <option value="INACTIVE">Tạm ẩn</option>
          </select>

          <button
            onClick={reset}
            aria-label="Đặt lại bộ lọc"
            className="rounded border border-stone-300 px-3 py-2.5 text-xs"
          >
            ↻
          </button>
        </div>
      </section>

      {/* TABLE */}
      <section className="overflow-hidden rounded-xl border border-stone-200 bg-white">
        {loading ? (
          <div className="px-4 py-16 text-center text-sm text-stone-500">
            Đang tải danh sách danh mục...
          </div>
        ) : error ? (
          <div className="px-4 py-16 text-center">
            <p className="text-sm text-red-600">{error}</p>

            <button
              onClick={() => {
                setLoading(true);
                setError('');
                loadCategories()
                  .catch(err =>
                    setError(
                      err instanceof Error
                        ? err.message
                        : 'Không thể tải danh mục.'
                    )
                  )
                  .finally(() => setLoading(false));
              }}
              className="mt-3 rounded border border-stone-300 px-4 py-2 text-xs"
            >
              Thử lại
            </button>
          </div>
        ) : (
          <CategoriesTable
            rows={rows}
            collapsed={collapsed}
            busy={busy}
            onToggleOpen={toggleOpen}
            onEdit={c => setDialog({ mode: 'edit', cat: c })}
            onDelete={setToDelete}
            onToggleStatus={toggleStatus}
          />
        )}

        {/* PAGINATION */}
        {!loading && !error && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-stone-200 bg-[#f6f2e9] px-4 py-3 text-xs text-stone-600">
            <span>
              Đang hiển thị <b>{shownGroups.length}</b> trên tổng số{' '}
              <b>{groups.length}</b> nhóm danh mục

              {parentsWithKids.length > 0 && (
                <>
                  {' '}•{' '}
                  <button
                    onClick={toggleAll}
                    className="font-semibold uppercase tracking-wider text-[#9a7b3c] hover:underline"
                  >
                    {parentsWithKids.every(id => collapsed.has(id))
                      ? 'Mở rộng tất cả danh mục con'
                      : 'Thu gọn tất cả danh mục con'}
                  </button>
                </>
              )}
            </span>

            <div className="flex items-center gap-1">
              <button
                disabled={cur === 1}
                onClick={() => setPage(cur - 1)}
                className="px-2 py-1 disabled:opacity-30"
                aria-label="Trang trước"
              >
                ‹
              </button>

              {Array.from({ length: pages }, (_, i) => i + 1).map(n => (
                <button
                  key={n}
                  onClick={() => setPage(n)}
                  aria-current={n === cur ? 'page' : undefined}
                  className={`h-7 w-7 rounded ${
                    n === cur
                      ? 'bg-[#0f1f3d] text-white'
                      : 'hover:bg-white'
                  }`}
                >
                  {n}
                </button>
              ))}

              <button
                disabled={cur === pages}
                onClick={() => setPage(cur + 1)}
                className="px-2 py-1 disabled:opacity-30"
                aria-label="Trang sau"
              >
                ›
              </button>
            </div>
          </div>
        )}
      </section>


      {/* CREATE / EDIT */}
      {dialog && (
        <CategoryFormDialog
          mode={dialog.mode}
          category={dialog.cat}
          all={categories}
          onClose={() => setDialog(null)}
          onSaved={msg => {
            setDialog(null);
            setNotice(msg);

            loadCategories().catch(err => {
              setError(
                err instanceof Error
                  ? err.message
                  : 'Không thể cập nhật danh sách.'
              );
            });
          }}
        />
      )}

      {/* DELETE CONFIRMATION */}
      {toDelete && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="cdel-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <h2
              id="cdel-title"
              className="font-display text-xl text-[#0f1f3d]"
            >
              Xóa danh mục “{toDelete.name}”?
            </h2>

            {delKids > 0 ? (
              <p className="mt-2 text-sm text-red-700">
                Danh mục đang có <b>{delKids}</b> danh mục con.
                Hãy chuyển hoặc xóa các danh mục con trước.
              </p>
            ) : (
              <>
                <p className="mt-2 text-sm text-stone-600">
                  Thao tác này không thể hoàn tác.
                  Nếu danh mục đang được sử dụng bởi sản phẩm sẽ bị từ chối xoá.
                </p>

                <p className="mt-2 text-[11px] text-stone-400">
                  Nếu chỉ muốn ngừng hiển thị, hãy chọn
                  “Tạm ẩn” thay vì xóa.
                </p>
              </>
            )}

            {deleteError && (
              <p
                role="alert"
                className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-xs text-red-700"
              >
                {deleteError}
              </p>
            )}
            <div className="mt-5 flex justify-end gap-2 text-xs font-semibold">
              <button
                onClick={() => setToDelete(null)}
                disabled={busy}
                className="rounded border border-stone-300 px-4 py-2.5"
              >
                Hủy
              </button>

              <button
                onClick={confirmDelete}
                disabled={busy || delKids > 0}
                className="rounded bg-red-600 px-4 py-2.5 text-white disabled:opacity-40"
              >
                {busy ? 'Đang xóa…' : 'Xóa danh mục'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}