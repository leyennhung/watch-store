import { Lock, LockOpen } from 'lucide-react';
import Link from 'next/link';
import type {
  AdminUser,
  UserStatus,
} from '@/features/user/types/admin-user.type';

type Props = {
  staff: AdminUser[];
  page: number;
  size: number;
  busy: boolean;
  onChangeStatus: (employee: AdminUser) => void;
};

const STATUS_INFO: Record<
  UserStatus,
  { label: string; cls: string }
> = {
  ACTIVE: {
    label: 'Hoạt động',
    cls: 'bg-emerald-100 text-emerald-800',
  },
  INACTIVE: {
    label: 'Ngừng hoạt động',
    cls: 'bg-stone-100 text-stone-700',
  },
  LOCKED: {
    label: 'Đã khóa',
    cls: 'bg-red-100 text-red-700',
  },
  SUSPENDED: {
    label: 'Đình chỉ',
    cls: 'bg-orange-100 text-orange-800',
  },
  PENDING_VERIFICATION: {
    label: 'Chờ xác minh',
    cls: 'bg-amber-100 text-amber-800',
  },
};

function initials(name: string | null) {
  if (!name?.trim()) return '?';

  return name
    .trim()
    .split(/\s+/)
    .slice(-2)
    .map((word) => word.charAt(0))
    .join('')
    .toUpperCase();
}

function formatDate(value: string | null) {
  if (!value) return '—';

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return '—';

  return new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export default function StaffTable({
  staff,
  page,
  size,
  busy,
  onChangeStatus,
}: Props) {
  return (
    <div data-admin-table-container className="min-w-0 w-full">
      <table data-admin-fit-table data-admin-table="staff" className="w-full text-left text-xs">
        <thead>
          <tr className="border-b border-stone-200 bg-[#f6f2e9] text-[10px] uppercase tracking-wider text-stone-500">
            {[
              'STT',
              'Nhân viên',
              'Liên hệ',
              'Vai trò',
              'Trạng thái',
              'Xác minh email',
              'Ngày tạo',
              'Đăng nhập gần nhất',
              'Thao tác',
            ].map((heading) => (
              <th
                key={heading}
                className="px-3 py-3 font-semibold"
              >
                {heading}
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          {staff.map((employee, index) => {
            const status = STATUS_INFO[employee.status];
            const isLocked = employee.status === 'LOCKED';

            const canChangeStatus =
              employee.status === 'ACTIVE' ||
              employee.status === 'LOCKED';

            return (
              <tr
                key={employee.id}
                className={`border-b border-stone-100 align-middle hover:bg-[#fbf8f2] ${
                  isLocked ? 'bg-red-50/30' : ''
                }`}
              >
                <td data-admin-cell="Thứ tự" className="px-3 py-3 text-stone-500">
                  {page * size + index + 1}
                </td>

                <td data-admin-cell="Nhân viên" className="px-3 py-3">
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#e8edf5] text-[11px] font-semibold text-[#0f1f3d]">
                      {initials(employee.fullName)}
                    </span>

                    <div className="min-w-0">
                      <span className="block break-words font-semibold text-[#0f1f3d]">
                        {employee.fullName ||
                          'Chưa cập nhật tên'}
                      </span>

                      <span
                        title={employee.id}
                        className="mt-1 block max-w-[180px] truncate text-[10px] text-stone-400"
                      >
                        ID: {employee.id}
                      </span>
                    </div>
                  </div>
                </td>

                <td data-admin-cell="Liên hệ" className="px-3 py-3">
                  <span className="block text-stone-700">
                    {employee.phone || '—'}
                  </span>

                  <span className="block break-all text-[10px] text-stone-500">
                    {employee.email}
                  </span>
                </td>

                <td data-admin-cell="Vai trò" className="px-3 py-3">
                  <div className="flex flex-wrap gap-1">
                    {employee.roles.map((role) => (
                      <span
                        key={role}
                        className="rounded bg-blue-50 px-2 py-1 text-[10px] font-semibold text-blue-700"
                      >
                        {role}
                      </span>
                    ))}
                  </div>
                </td>

                <td data-admin-cell="Trạng thái" className="px-3 py-3">
                  <span
                    className={`inline-block rounded-full px-2.5 py-1 text-[10px] font-semibold ${status.cls}`}
                  >
                    ● {status.label}
                  </span>
                </td>

                <td data-admin-cell="Xác minh email" className="px-3 py-3">
                  {employee.emailVerified ? (
                    <span className="font-medium text-emerald-700">
                      ✓ Đã xác minh
                    </span>
                  ) : (
                    <span className="text-amber-700">
                      Chưa xác minh
                    </span>
                  )}
                </td>

                <td data-admin-cell="Ngày tạo" className="whitespace-nowrap px-3 py-3 text-stone-600">
                  {formatDate(employee.createdAt)}
                </td>

                <td data-admin-cell="Đăng nhập gần nhất" className="whitespace-nowrap px-3 py-3 text-stone-600">
                  {formatDate(employee.lastLoginAt)}
                </td>

                <td data-admin-cell="Thao tác" className="px-3 py-3">
                    <div className="flex items-center gap-1.5">
                        {/* Xem chi tiết nhân viên */}
                        <Link
                        href={`/admin/staff/${employee.id}`}
                        className="inline-flex h-8 items-center justify-center rounded bg-[#0f1f3d] px-2.5 text-[10px] font-semibold uppercase tracking-wider text-white transition-colors hover:bg-[#1b3158]"
                        >
                        Chi tiết
                        </Link>

                        {/* Khóa / mở khóa tài khoản */}
                        <button
                        type="button"
                        disabled={busy || !canChangeStatus}
                        onClick={() => onChangeStatus(employee)}
                        title={
                            isLocked
                            ? 'Mở khóa tài khoản'
                            : 'Khóa tài khoản'
                        }
                        aria-label={
                            isLocked
                            ? `Mở khóa tài khoản ${employee.fullName || employee.email}`
                            : `Khóa tài khoản ${employee.fullName || employee.email}`
                        }
                        className={`inline-flex h-8 w-8 items-center justify-center rounded border transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
                            isLocked
                            ? 'border-emerald-200 text-emerald-700 hover:bg-emerald-50'
                            : 'border-red-200 text-red-700 hover:bg-red-50'
                        }`}
                        >
                        {isLocked ? (
                            <LockOpen size={15} strokeWidth={1.8} />
                        ) : (
                            <Lock size={15} strokeWidth={1.8} />
                        )}
                        </button>
                    </div>
                    </td>
              </tr>
            );
          })}

          {staff.length === 0 && (
            <tr>
              <td
                colSpan={9}
                className="px-3 py-14 text-center text-stone-400"
              >
                Không có nhân viên phù hợp.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
