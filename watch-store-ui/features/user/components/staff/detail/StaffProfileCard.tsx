
import type { ReactNode } from 'react';
import type { AdminStaffDetail, UserRole, UserStatus } from '@/features/user/types/admin-user.type';

type Props = { staff: AdminStaffDetail };

const STATUS_INFO: Record<UserStatus, { label: string; cls: string }> = {
  ACTIVE: { label: 'Hoạt động', cls: 'bg-emerald-50 text-emerald-700 ring-emerald-200' },
  INACTIVE: { label: 'Ngừng hoạt động', cls: 'bg-stone-100 text-stone-700 ring-stone-200' },
  LOCKED: { label: 'Đã khóa', cls: 'bg-red-50 text-red-700 ring-red-200' },
  SUSPENDED: { label: 'Đình chỉ', cls: 'bg-orange-50 text-orange-700 ring-orange-200' },
  PENDING_VERIFICATION: { label: 'Chờ xác minh', cls: 'bg-amber-50 text-amber-700 ring-amber-200' },
};

const ROLE_LABELS: Record<UserRole, string> = {
  ADMIN: 'Quản trị viên', STAFF: 'Nhân viên', CUSTOMER: 'Khách hàng',
};

const formatDate = (value: string | null) => {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '—' : date.toLocaleString('vi-VN');
};

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-[10px] font-medium uppercase tracking-wide text-stone-400">{label}</dt>
      <dd className="mt-2 break-words text-xs font-medium leading-relaxed text-stone-800">{children}</dd>
    </div>
  );
}

export default function StaffProfileCard({ staff }: Props) {
  const status = STATUS_INFO[staff.status];

  return (
    <section className="rounded-xl border border-stone-200 bg-white p-5">
      <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#9a7b3c]">Hồ sơ nhân viên</p>
      <h2 className="mt-1 font-display text-xl text-[#0f1f3d]">Thông Tin Tài Khoản</h2>

      <dl className="mt-5 grid gap-5 sm:grid-cols-2">
        <Row label="Họ và tên">{staff.fullName || 'Chưa cập nhật'}</Row>

        <Row label="Số điện thoại">
          {staff.phone ? <a href={`tel:${staff.phone}`} className="hover:text-[#9a7b3c]">{staff.phone}</a> : 'Chưa cập nhật'}
        </Row>

        <Row label="Email">
          <a href={`mailto:${staff.email}`} className="break-all hover:text-[#9a7b3c]">{staff.email}</a>
        </Row>

        <Row label="Xác minh email">
          <span className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-semibold ring-1 ring-inset ${
            staff.emailVerified ? 'bg-emerald-50 text-emerald-700 ring-emerald-200' : 'bg-amber-50 text-amber-700 ring-amber-200'
          }`}>
            {staff.emailVerified ? '✓ Đã xác minh' : 'Chưa xác minh'}
          </span>
        </Row>

        <Row label="Trạng thái tài khoản">
          <span className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-semibold ring-1 ring-inset ${status.cls}`}>
            {status.label}
          </span>
        </Row>

        <Row label="Vai trò">
          <div className="flex flex-wrap gap-1.5">
            {staff.roles.length ? staff.roles.map(role => (
              <span key={role} className="rounded-full bg-blue-50 px-2.5 py-1 text-[10px] font-semibold text-blue-800 ring-1 ring-inset ring-blue-200">
                {ROLE_LABELS[role] ?? role}
              </span>
            )) : 'Chưa có vai trò'}
          </div>
        </Row>

        <Row label="Ngày tạo tài khoản">{formatDate(staff.createdAt)}</Row>
        <Row label="Đăng nhập gần nhất">{formatDate(staff.lastLoginAt)}</Row>
      </dl>

      <div className="mt-6 border-t border-stone-100 pt-4">
        <p className="text-[10px] font-medium uppercase tracking-wide text-stone-400">Mã tài khoản</p>
        <p className="mt-2 break-all rounded-md bg-stone-50 px-3 py-2 font-mono text-[11px] text-stone-600">{staff.id}</p>
      </div>
    </section>
  );
}
