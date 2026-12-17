import Link from 'next/link';
import { Lock, LockOpen } from 'lucide-react';
import type {AdminUser, UserStatus} from '@/features/user/types/admin-user.type';

type Props = {
  customers: AdminUser[];
  page: number;
  size: number;
  busy: boolean;
  onChangeStatus: (customer: AdminUser) => void;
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

export default function CustomersTable({
  customers,
  page,
  size,
  busy,
  onChangeStatus,
}: Props) {
  return (
    <div data-admin-table-container className="min-w-0 w-full">
      <table data-admin-fit-table data-admin-table="customers" className="w-full text-left text-xs">
        <thead>
          <tr className="border-b border-stone-200 bg-[#f6f2e9] text-[10px] uppercase tracking-wider text-stone-500">
            {[
              'STT',
              'Khách hàng',
              'Liên hệ',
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
          {customers.map((customer, index) => {
            const status = STATUS_INFO[customer.status];
            const isLocked = customer.status === 'LOCKED';

            return (
              <tr
                key={customer.id}
                className={`border-b border-stone-100 align-middle hover:bg-[#fbf8f2] ${
                  isLocked ? 'bg-red-50/30' : ''
                }`}
              >
                <td data-admin-cell="Thứ tự" className="px-3 py-3 text-stone-500">
                  {page * size + index + 1}
                </td>

                <td data-admin-cell="Khách hàng" className="px-3 py-3">
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#f1e6c8] text-[11px] font-semibold text-[#8a6a25]">
                      {initials(customer.fullName)}
                    </span>

                    <span className="min-w-0">
                      <Link
                        href={`/admin/customers/${customer.id}`}
                        className="break-words font-semibold text-[#0f1f3d] hover:text-[#9a7b3c]"
                      >
                        {customer.fullName || 'Chưa cập nhật tên'}
                      </Link>

                      <span
                        title={customer.id}
                        className="mt-1 block max-w-[180px] truncate text-[10px] text-stone-400"
                      >
                        ID: {customer.id}
                      </span>
                    </span>
                  </div>
                </td>

                <td data-admin-cell="Liên hệ" className="px-3 py-3">
                  <span className="block text-stone-700">
                    {customer.phone || '—'}
                  </span>

                  <span className="block break-all text-[10px] text-stone-500">
                    {customer.email}
                  </span>
                </td>

                <td data-admin-cell="Trạng thái" className="px-3 py-3">
                  <span
                    className={`inline-block rounded-full px-2.5 py-1 text-[10px] font-semibold ${status.cls}`}
                  >
                    ● {status.label}
                  </span>
                </td>

                <td data-admin-cell="Xác minh email" className="px-3 py-3">
                  {customer.emailVerified ? (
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
                  {formatDate(customer.createdAt)}
                </td>

                <td data-admin-cell="Đăng nhập gần nhất" className="whitespace-nowrap px-3 py-3 text-stone-600">
                  {formatDate(customer.lastLoginAt)}
                </td>

                <td data-admin-cell="Thao tác" className="px-3 py-3">
                  <div className="flex gap-1.5 text-[10px] font-semibold uppercase tracking-wider">
                    <Link
                      href={`/admin/customers/${customer.id}`}
                      className="rounded bg-[#0f1f3d] px-2.5 py-2 text-white hover:bg-[#1b3158]"
                    >
                      Chi tiết
                    </Link>
                <button
                type="button"
                disabled={
                    busy ||
                    (customer.status !== 'ACTIVE' &&
                    customer.status !== 'LOCKED')
                }
                onClick={() => onChangeStatus(customer)}
                title={isLocked ? 'Mở khóa tài khoản' : 'Khóa tài khoản'}
                aria-label={
                    isLocked
                    ? `Mở khóa tài khoản ${customer.fullName || customer.email}`
                    : `Khóa tài khoản ${customer.fullName || customer.email}`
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

          {customers.length === 0 && (
            <tr>
              <td
                colSpan={8}
                className="px-3 py-14 text-center text-stone-400"
              >
                Không có khách hàng phù hợp.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
