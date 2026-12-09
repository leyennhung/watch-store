
'use client';

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';

import { movementService } from '../services/movement.service';

import type {
  AdminMovement,
  MovementRequest,
  MovementType,
} from '../types/movement.type';



import MovementsStats from './MovementsStats';
import MovementsTable, { type SortOrder } from './MovementsTable';
import MovementFormDialog from './MovementFormDialog';
import MovementDeleteDialog from './MovementDeleteDialog';
import { MOVEMENT_TYPE_LABELS, MOVEMENT_TYPES } from '../utils/movement-options';

const PAGE = 10;

type TypeFilter = 'all' | MovementType;

const norm = (value: string) =>
  value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd');

export default function MovementsView() {
  // DATA
  const [movements, setMovements] = useState<AdminMovement[]>([]);

  // LOADING
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  // NOTIFICATION
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  // FILTER
  const [q, setQ] = useState('');
  const [type, setType] = useState<TypeFilter>('all');
  const [manufacturer, setManufacturer] = useState('all');
  const [sortOrder, setSortOrder] = useState<SortOrder>('asc');
  const [page, setPage] = useState(1);

  // CREATE / EDIT
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<AdminMovement | null>(null);

  // DELETE
  const [toDelete, setToDelete] = useState<AdminMovement | null>(null);
  const [deleteError, setDeleteError] = useState('');

  // API
  const loadMovements = useCallback(async () => {
    const data = await movementService.getAllMovements();
    setMovements(data);
  }, []);

  useEffect(() => {
    let active = true;

    movementService
      .getAllMovements()
      .then(data => {
        if (active) setMovements(data);
      })
      .catch(err => {
        if (!active) return;

        setError(
          err instanceof Error
            ? err.message
            : 'Không thể tải dữ liệu quản lý bộ máy.'
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  // MANUFACTURER OPTIONS
  const manufacturers = useMemo(() => {
    return Array.from(
      new Set(
        movements
          .map(m => m.manufacturer?.trim())
          .filter((value): value is string => Boolean(value))
      )
    ).sort((a, b) => a.localeCompare(b, 'vi'));
  }, [movements]);

  // FILTER
  const filtered = useMemo(() => {
    const tokens = norm(q).split(/\s+/).filter(Boolean);

    return movements.filter(movement => {
      const haystack = norm(
        `${movement.name} ${movement.manufacturer ?? ''} ${movement.description ?? ''} ${MOVEMENT_TYPE_LABELS[movement.type]}`
      );

      if (
        tokens.length > 0 &&
        !tokens.every(token => haystack.includes(token))
      ) {
        return false;
      }

      if (type !== 'all' && movement.type !== type) {
        return false;
      }

      if (
        manufacturer !== 'all' &&
        movement.manufacturer?.trim() !== manufacturer
      ) {
        return false;
      }

      return true;
    });
  }, [movements, q, type, manufacturer]);

  // SORT BY ID
  const sorted = useMemo(() => {
    return [...filtered].sort((a, b) =>
      sortOrder === 'asc'
        ? a.id - b.id
        : b.id - a.id
    );
  }, [filtered, sortOrder]);

  // PAGINATION
  const pages = Math.max(1, Math.ceil(sorted.length / PAGE));
  const cur = Math.min(page, pages);

  const shown = sorted.slice(
    (cur - 1) * PAGE,
    cur * PAGE
  );

  function toggleSort() {
    setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc');
    setPage(1);
  }

  function reset() {
    setQ('');
    setType('all');
    setManufacturer('all');
    setSortOrder('asc');
    setPage(1);
  }

  // CREATE / EDIT
  function openCreate() {
    setEditing(null);
    setFormOpen(true);
    setNotice('');
  }

  function openEdit(movement: AdminMovement) {
    setEditing(movement);
    setFormOpen(true);
    setNotice('');
  }

  async function handleSave(
    payload: MovementRequest
  ): Promise<void> {
    if (busy) return;

    setBusy(true);
    setNotice('');

    try {
      if (editing) {
        await movementService.updateMovement(editing.id, payload);
      } else {
        await movementService.createMovement(payload);
      }

      await loadMovements();

      setNotice(
        editing
          ? `Đã cập nhật bộ máy "${payload.name}".`
          : `Đã thêm bộ máy "${payload.name}".`
      );

      setFormOpen(false);
      setEditing(null);
    } finally {
      // Lỗi sẽ được chuyển về MovementFormDialog
      // để hiển thị trong banner.
      setBusy(false);
    }
  }

  // DELETE
  function openDelete(movement: AdminMovement) {
    setToDelete(movement);
    setDeleteError('');
    setNotice('');
  }

  async function confirmDelete() {
    if (!toDelete || busy) return;

    const target = toDelete;

    setBusy(true);
    setDeleteError('');

    try {
      await movementService.deleteMovement(target.id);
      await loadMovements();

      setToDelete(null);
      setNotice(`Đã xóa bộ máy "${target.name}".`);
    } catch (err) {
      setDeleteError(
        err instanceof Error
          ? err.message
          : 'Không thể xóa bộ máy.'
      );
    } finally {
      setBusy(false);
    }
  }

  // EXPORT CSV
  function exportCsv() {
    const data = [
      [
        'STT',
        'ID',
        'Tên bộ máy',
        'Loại bộ máy',
        'Nhà sản xuất',
        'Trữ cót (giờ)',
        'Số chân kính',
        'Tần số (vph)',
        'Mô tả',
      ],
      ...sorted.map((m, index) => [
        String(
          sortOrder === 'asc'
            ? index + 1
            : sorted.length - index
        ),
        String(m.id),
        m.name,
        MOVEMENT_TYPE_LABELS[m.type],
        m.manufacturer ?? '',
        m.powerReserve == null ? '' : String(m.powerReserve),
        m.jewelCount == null ? '' : String(m.jewelCount),
        m.frequency == null ? '' : String(m.frequency),
        m.description ?? '',
      ]),
    ];

    const csv =
      '\uFEFF' +
      data
        .map(row =>
          row
            .map(value =>
              `"${String(value).replace(/"/g, '""')}"`
            )
            .join(',')
        )
        .join('\r\n');

    const url = URL.createObjectURL(
      new Blob([csv], {
        type: 'text/csv;charset=utf-8',
      })
    );

    const a = document.createElement('a');
    a.href = url;
    a.download = 'bo-may-dong-ho.csv';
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
          <b className="text-[#9a7b3c]">
            QUẢN LÝ BỘ MÁY
          </b>
        </p>

        <span className="mt-3 inline-block rounded border border-stone-200 bg-white px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#9a7b3c]">
          Bộ máy đồng hồ
        </span>

        <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl text-[#0f1f3d] md:text-4xl">
              Quản Lý Bộ Máy
            </h1>

            <p className="mt-3 max-w-md text-sm text-stone-500">
              Quản lý các bộ máy đồng hồ, thông số kỹ thuật
              và nhà sản xuất trên website HORLOGE Genève.
            </p>
          </div>

          <div className="flex flex-wrap gap-2 text-[11px] font-semibold uppercase tracking-wider">
            <button
              type="button"
              onClick={exportCsv}
              disabled={loading || !!error}
              className="rounded border border-stone-300 bg-white px-4 py-2.5 disabled:opacity-50"
            >
              ↧ Xuất file (CSV)
            </button>

            <button
              type="button"
              onClick={openCreate}
              disabled={busy || loading || !!error}
              className="rounded bg-[#e6b457] px-4 py-2.5 text-[#0f1f3d] disabled:opacity-50"
            >
              + Thêm bộ máy mới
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
            type="button"
            onClick={() => setNotice('')}
            aria-label="Đóng thông báo"
            className="ml-4"
          >
            ✕
          </button>
        </p>
      )}

      {/* STATS */}
      <MovementsStats movements={movements} />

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
              placeholder="Tìm tên bộ máy, nhà sản xuất…"
              aria-label="Tìm bộ máy"
              className="w-full outline-none"
            />
          </label>

          <select
            aria-label="Loại bộ máy"
            value={type}
            onChange={e => {
              setType(e.target.value as TypeFilter);
              setPage(1);
            }}
            className={sel}
          >
            <option value="all">Tất cả loại bộ máy</option>

            {MOVEMENT_TYPES.map(value => (
              <option key={value} value={value}>
                {MOVEMENT_TYPE_LABELS[value]}
              </option>
            ))}
          </select>

          <select
            aria-label="Nhà sản xuất"
            value={manufacturer}
            onChange={e => {
              setManufacturer(e.target.value);
              setPage(1);
            }}
            className={sel}
          >
            <option value="all">Tất cả nhà sản xuất</option>

            {manufacturers.map(value => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={reset}
            aria-label="Đặt lại bộ lọc"
            title="Đặt lại bộ lọc"
            className="rounded border border-stone-300 px-3 py-2.5 text-xs"
          >
            ↻
          </button>
        </div>
      </section>

      {/* TABLE + PAGINATION */}
      <section className="overflow-hidden rounded-xl border border-stone-200 bg-white">
        {loading ? (
          <div className="px-4 py-16 text-center text-sm text-stone-500">
            Đang tải danh sách bộ máy...
          </div>
        ) : error ? (
          <div className="px-4 py-16 text-center">
            <p className="text-sm text-red-600">{error}</p>

            <button
              type="button"
              onClick={() => {
                setLoading(true);
                setError('');

                loadMovements()
                  .catch(err => {
                    setError(
                      err instanceof Error
                        ? err.message
                        : 'Không thể tải bộ máy.'
                    );
                  })
                  .finally(() => setLoading(false));
              }}
              className="mt-3 rounded border border-stone-300 px-4 py-2 text-xs"
            >
              Thử lại
            </button>
          </div>
        ) : (
          <MovementsTable
            movements={shown}
            startIndex={(cur - 1) * PAGE}
            total={sorted.length}
            sortOrder={sortOrder}
            busy={busy}
            onSort={toggleSort}
            onEdit={openEdit}
            onDelete={openDelete}
          />
        )}

        {!loading && !error && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-stone-200 bg-[#f6f2e9] px-4 py-3 text-xs text-stone-600">
            <span>
              Đang hiển thị <b>{shown.length}</b> trên tổng số{' '}
              <b>{filtered.length}</b> bộ máy
            </span>

            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled={cur === 1}
                onClick={() => setPage(cur - 1)}
                className="px-2 py-1 disabled:opacity-30"
                aria-label="Trang trước"
              >
                ‹
              </button>

              {Array.from(
                { length: pages },
                (_, i) => i + 1
              ).map(n => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setPage(n)}
                  aria-current={
                    n === cur ? 'page' : undefined
                  }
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
                type="button"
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
      <MovementFormDialog
        open={formOpen}
        movement={editing}
        busy={busy}
        onClose={() => {
          if (!busy) {
            setFormOpen(false);
            setEditing(null);
          }
        }}
        onSave={handleSave}
      />

      {/* DELETE */}
      <MovementDeleteDialog
        movement={toDelete}
        busy={busy}
        error={deleteError}
        onClose={() => {
          if (!busy) {
            setToDelete(null);
            setDeleteError('');
          }
        }}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
