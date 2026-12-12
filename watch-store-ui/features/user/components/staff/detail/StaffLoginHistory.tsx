import { History } from 'lucide-react';

import type {
  StaffLoginSession,
} from '@/features/user/types/admin-user.type';

type Props = {
  sessions?: StaffLoginSession[];
};

const STATUS_INFO = {
  ACTIVE: {
    label: 'Đang hoạt động',
    cls: 'bg-emerald-100 text-emerald-800',
  },
  REVOKED: {
    label: 'Đã thu hồi',
    cls: 'bg-red-100 text-red-700',
  },
  EXPIRED: {
    label: 'Hết hạn',
    cls: 'bg-stone-100 text-stone-700',
  },
};

function formatDate(value?: string | null) {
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

export default function StaffLoginHistory({
  sessions,
}: Props) {
  const sorted = [...(sessions ?? [])].sort(
    (a, b) =>
      new Date(b.createdAt).getTime() -
      new Date(a.createdAt).getTime(),
  );

  return (
    <section className="overflow-hidden rounded-xl border border-stone-200 bg-white">
      <div className="flex items-center gap-3 border-b border-stone-100 p-5">
        <History size={21} className="text-[#9a7b3c]" />

        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#9a7b3c]">
            Bảo mật tài khoản
          </p>

          <h2 className="mt-1 font-display text-xl text-[#0f1f3d]">
            Lịch Sử Phiên Đăng Nhập
          </h2>
        </div>
      </div>

      {sessions === undefined ? (
        <div className="px-5 py-12 text-center text-xs text-stone-500">
          Chưa có dữ liệu phiên đăng nhập từ backend.
        </div>
      ) : sorted.length === 0 ? (
        <div className="px-5 py-12 text-center text-xs text-stone-500">
          Không có phiên đăng nhập nào.
        </div>
      ) : (
        <div data-admin-table-container className="min-w-0 w-full">
          <table data-admin-fit-table className="w-full text-left text-xs">
            <thead className="bg-[#f6f2e9] text-[10px] uppercase tracking-wider text-stone-500">
              <tr>
                {[
                  'Thời gian đăng nhập',
                  'Hoạt động gần nhất',
                  'Địa chỉ IP',
                  'Thiết bị',
                  'Trạng thái',
                ].map((heading) => (
                  <th
                    key={heading}
                    className="px-4 py-3 font-semibold"
                  >
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {sorted.map(session => {
                const statusInfo = STATUS_INFO[session.status] ?? {
                    label: session.status,
                    cls: 'bg-stone-100 text-stone-700',
                };

                return (
                    <tr
                    key={session.id}
                    className="border-t border-stone-100 hover:bg-[#fbf8f2]"
                    >
                    <td data-admin-cell="Thời gian đăng nhập" className="whitespace-nowrap px-4 py-3">
                        {formatDate(session.createdAt)}
                    </td>

                    <td data-admin-cell="Hoạt động gần nhất" className="whitespace-nowrap px-4 py-3">
                        {formatDate(session.lastUsedAt)}
                    </td>

                    <td data-admin-cell="Địa chỉ IP" className="px-4 py-3">
                        {session.ipAddress || '—'}
                    </td>

                    <td data-admin-cell="Thiết bị"
                        title={session.userAgent || undefined}
                        className="max-w-[260px] truncate px-4 py-3"
                    >
                        {session.userAgent || '—'}
                    </td>

                    <td data-admin-cell="Trạng thái" className="px-4 py-3">
                        <span
                        className={`inline-block whitespace-nowrap rounded-full px-2.5 py-1 text-[10px] font-semibold ${statusInfo.cls}`}
                        >
                        {statusInfo.label}
                        </span>
                    </td>
                    </tr>
                );
                })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}