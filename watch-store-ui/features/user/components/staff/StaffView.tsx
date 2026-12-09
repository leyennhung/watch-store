'use client';

import { useCallback, useEffect, useState } from 'react';

import { adminUserService } from '@/features/user/services/admin-user.service';

import type {
  AdminUser,
  UserStatus,
} from '@/features/user/types/admin-user.type';

import StaffStats from './StaffStats';
import StaffTable from './StaffTable';
import LockDialog from '../customers/LockDialog';

const PAGE_SIZE = 10;

type StatusFilter = UserStatus | '';

const STATUS_OPTIONS: {
  value: StatusFilter;
  label: string;
}[] = [
  { value: '', label: 'Tất cả trạng thái' },
  { value: 'ACTIVE', label: 'Đang hoạt động' },
  { value: 'INACTIVE', label: 'Ngừng hoạt động' },
  { value: 'LOCKED', label: 'Đã khóa' },
  { value: 'SUSPENDED', label: 'Đình chỉ' },
  {
    value: 'PENDING_VERIFICATION',
    label: 'Chờ xác minh',
  },
];

const selectClass =
  'rounded border border-stone-300 bg-white px-3 py-2.5 text-xs outline-none focus:border-[#9a7b3c]';

export default function StaffView() {
  const [staff, setStaff] = useState<AdminUser[]>([]);

  const [keyword, setKeyword] = useState('');
  const [search, setSearch] = useState('');

  const [status, setStatus] = useState<StatusFilter>('');
  const [sort, setSort] = useState<'asc' | 'desc'>('desc');

  const [page, setPage] = useState(0);
  const [totalElements, setTotalElements] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [statusTarget, setStatusTarget] =
    useState<AdminUser | null>(null);

  const [refreshKey, setRefreshKey] = useState(0);

  // Debounce tìm kiếm
  useEffect(() => {
    const timer = setTimeout(() => {
      setPage(0);
      setSearch(keyword.trim());
    }, 400);

    return () => clearTimeout(timer);
  }, [keyword]);

  // Lấy danh sách nhân viên
  useEffect(() => {
    let active = true;

    async function loadStaff() {
      setLoading(true);
      setError('');

      try {
        const response = await adminUserService.getStaff({
          keyword: search || undefined,
          status: status || undefined,
          page,
          size: PAGE_SIZE,
          sort,
        });

        if (!active) return;

        setStaff(response.data);
        setTotalElements(response.totalElements);
      } catch (err) {
        if (!active) return;

        setStaff([]);
        setTotalElements(0);

        setError(
          err instanceof Error
            ? err.message
            : 'Không thể tải danh sách nhân viên.',
        );
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadStaff();

    return () => {
      active = false;
    };
  }, [search, status, sort, page, refreshKey]);

  const refresh = useCallback(() => {
    setRefreshKey((value) => value + 1);
  }, []);

  const resetFilters = useCallback(() => {
    setKeyword('');
    setSearch('');
    setStatus('');
    setSort('desc');
    setPage(0);
    setNotice('');
    setRefreshKey((value) => value + 1);
  }, []);

  const totalPages = Math.max(
    1,
    Math.ceil(totalElements / PAGE_SIZE),
  );

  const from =
    totalElements === 0 ? 0 : page * PAGE_SIZE + 1;

  const to = page * PAGE_SIZE + staff.length;

  function changeStatus(next: StatusFilter) {
    setStatus(next);
    setPage(0);
  }

  function changeSort(next: 'asc' | 'desc') {
    setSort(next);
    setPage(0);
  }

  // Xuất CSV trang hiện tại
  function exportCsv() {
    const header = [
      'ID',
      'Ho ten',
      'Email',
      'So dien thoai',
      'Vai tro',
      'Trang thai',
      'Xac minh email',
      'Ngay tao',
      'Dang nhap gan nhat',
    ];

    const rows = staff.map((employee) => [
      employee.id,
      employee.fullName ?? '',
      employee.email,
      employee.phone ?? '',
      employee.roles.join(', '),
      employee.status,
      employee.emailVerified
        ? 'Da xac minh'
        : 'Chua xac minh',
      employee.createdAt,
      employee.lastLoginAt ?? '',
    ]);

    const csv =
      '\uFEFF' +
      [header, ...rows]
        .map((row) =>
          row
            .map((value) => {
              // Tránh spreadsheet hiểu dữ liệu nhập vào là công thức.
              const text = String(value);
              const safe = /^[\s]*[=+\-@\t\r]/.test(text)
                ? `'${text}`
                : text;

              return `"${safe.replace(/"/g, '""')}"`;
            })
            .join(','),
        )
        .join('\r\n');

    const url = URL.createObjectURL(
      new Blob([csv], {
        type: 'text/csv;charset=utf-8',
      }),
    );

    const anchor = document.createElement('a');

    anchor.href = url;
    anchor.download = `nhan-vien-trang-${page + 1}.csv`;

    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* HEADER */}
      <div>
        <p className="text-[11px] text-stone-500">
          ADMIN / NGHIỆP VỤ &amp; NHÂN SỰ /{' '}
          <b className="text-[#9a7b3c]">
            NHÂN VIÊN
          </b>
        </p>

        <p className="mt-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#9a7b3c]">
          ● Hồ sơ nhân viên &amp; tài khoản
        </p>

        <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl text-[#0f1f3d] md:text-4xl">
              Quản Lý Nhân Viên
            </h1>

            <p className="mt-1 max-w-xl text-sm text-stone-600">
              Theo dõi thông tin, vai trò, trạng thái
              tài khoản và lịch sử đăng nhập của nhân viên.
            </p>
          </div>

          <div className="flex flex-wrap gap-2 text-[11px] font-semibold uppercase tracking-wider">
            <button
              type="button"
              onClick={() => {
                refresh();
                setNotice(
                  'Đang cập nhật danh sách nhân viên.',
                );
              }}
              disabled={loading}
              className="rounded border border-stone-300 bg-white px-4 py-2.5 disabled:opacity-50"
            >
              ⟳ Làm mới
            </button>

            <button
              type="button"
              onClick={exportCsv}
              disabled={loading || staff.length === 0}
              className="rounded border border-stone-300 bg-white px-4 py-2.5 disabled:opacity-50"
            >
              ↧ Xuất CSV (trang này)
            </button>
          </div>
        </div>
      </div>

      {/* THÔNG BÁO */}
      {notice && (
        <div
          role="status"
          className="flex items-center justify-between rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs text-emerald-800"
        >
          <span>{notice}</span>

          <button
            type="button"
            onClick={() => setNotice('')}
            aria-label="Đóng thông báo"
          >
            ✕
          </button>
        </div>
      )}

      {/* THỐNG KÊ */}
      <StaffStats
        staff={staff}
        totalElements={totalElements}
        loading={loading}
      />

      {/* DANH SÁCH */}
      <section className="overflow-hidden rounded-xl border border-stone-200 bg-white">
        {/* FILTER */}
        <div className="flex flex-wrap items-center gap-3 border-b border-stone-200 p-4">
          <div className="flex flex-wrap gap-1">
            {[
              {
                id: '' as StatusFilter,
                label: 'Tất cả',
              },
              {
                id: 'ACTIVE' as StatusFilter,
                label: 'Hoạt động',
              },
              {
                id: 'LOCKED' as StatusFilter,
                label: 'Đã khóa',
              },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => changeStatus(tab.id)}
                aria-pressed={status === tab.id}
                className={`rounded px-3 py-2 text-xs ${
                  status === tab.id
                    ? 'bg-[#0f1f3d] font-semibold text-white'
                    : 'text-stone-600 hover:bg-stone-100'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <label className="flex min-w-[220px] flex-1 items-center gap-2 rounded border border-stone-300 px-3 py-2.5 text-xs">
            <span className="text-stone-400">⌕</span>

            <input
              value={keyword}
              onChange={(event) =>
                setKeyword(event.target.value)
              }
              placeholder="Tìm tên, email, số điện thoại..."
              aria-label="Tìm nhân viên"
              className="w-full bg-transparent outline-none"
            />
          </label>

          <select
            aria-label="Lọc trạng thái"
            value={status}
            onChange={(event) =>
              changeStatus(
                event.target.value as StatusFilter,
              )
            }
            className={selectClass}
          >
            {STATUS_OPTIONS.map((option) => (
              <option
                key={option.value}
                value={option.value}
              >
                {option.label}
              </option>
            ))}
          </select>

          <select
            aria-label="Sắp xếp"
            value={sort}
            onChange={(event) =>
              changeSort(
                event.target.value as 'asc' | 'desc',
              )
            }
            className={selectClass}
          >
            <option value="desc">Mới nhất</option>
            <option value="asc">Cũ nhất</option>
          </select>

          <button
            type="button"
            onClick={resetFilters}
            aria-label="Đặt lại bộ lọc"
            title="Đặt lại bộ lọc"
            className="rounded border border-stone-300 px-3 py-2.5 text-xs"
          >
            ↻
          </button>
        </div>

        {/* ERROR */}
        {error && (
          <div
            role="alert"
            className="m-4 flex flex-wrap items-center justify-between gap-3 rounded border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700"
          >
            <span>{error}</span>

            <button
              type="button"
              onClick={refresh}
              className="font-semibold underline"
            >
              Thử lại
            </button>
          </div>
        )}

        {/* TABLE */}
        {loading ? (
          <div className="py-20 text-center text-sm text-stone-500">
            Đang tải danh sách nhân viên...
          </div>
        ) : !error ? (
          <StaffTable
            staff={staff}
            page={page}
            size={PAGE_SIZE}
            busy={loading}
            onChangeStatus={setStatusTarget}
          />
        ) : null}

        {/* PAGINATION */}
        {!loading && !error && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-stone-200 bg-[#f6f2e9] px-4 py-3 text-xs text-stone-600">
            <span>
              Hiển thị {from} – {to} trong tổng số{' '}
              <b>{totalElements}</b> nhân viên
            </span>

            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled={page === 0}
                onClick={() =>
                  setPage((value) =>
                    Math.max(0, value - 1),
                  )
                }
                className="rounded px-3 py-1.5 hover:bg-white disabled:opacity-30"
                aria-label="Trang trước"
              >
                ‹
              </button>

              <span className="px-3 font-medium text-[#0f1f3d]">
                Trang {page + 1} / {totalPages}
              </span>

              <button
                type="button"
                disabled={page >= totalPages - 1}
                onClick={() =>
                  setPage((value) => value + 1)
                }
                className="rounded px-3 py-1.5 hover:bg-white disabled:opacity-30"
                aria-label="Trang sau"
              >
                ›
              </button>
            </div>
          </div>
        )}
      </section>

      {/* DIALOG KHÓA / MỞ KHÓA */}
      {statusTarget && (
        <LockDialog
          customer={statusTarget}
          accountType="staff"
          onClose={() => setStatusTarget(null)}
          onDone={(message) => {
            setStatusTarget(null);
            setNotice(message);
            refresh();
          }}
        />
      )}
    </div>
  );
}