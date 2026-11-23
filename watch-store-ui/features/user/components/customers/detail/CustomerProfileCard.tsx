
import type { ReactNode } from 'react';
import type { AdminCustomerDetail, UserRole, UserStatus } from '@/features/user/types/admin-user.type';

type Props = { customer: AdminCustomerDetail };

const ROLE_LABELS: Record<UserRole, string> = {
  ADMIN: 'Quản trị viên', STAFF: 'Nhân viên', CUSTOMER: 'Khách hàng',
};

const STATUS_LABELS: Record<UserStatus, string> = {
  ACTIVE: 'Hoạt động',
  INACTIVE: 'Ngừng hoạt động',
  LOCKED: 'Đã khóa',
  SUSPENDED: 'Đình chỉ',
  PENDING_VERIFICATION: 'Chờ xác minh',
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

export default function CustomerProfileCard({ customer: c }: Props) {
  return (
    <section className="rounded-xl border border-stone-200 bg-white p-5">
      <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#9a7b3c]">Hồ sơ khách hàng</p>
      <h2 className="mt-1 font-display text-xl text-[#0f1f3d]">Thông Tin Tài Khoản</h2>

      <dl className="mt-5 grid gap-5 sm:grid-cols-2">
        <Row label="Họ và tên">{c.fullName || 'Chưa cập nhật'}</Row>
        <Row label="Số điện thoại">
          {c.phone ? <a href={`tel:${c.phone}`} className="hover:text-[#9a7b3c]">{c.phone}</a> : 'Chưa cập nhật'}
        </Row>
        <Row label="Email">
          <a href={`mailto:${c.email}`} className="break-all hover:text-[#9a7b3c]">{c.email}</a>
        </Row>
        <Row label="Xác minh email">
          <span className={c.emailVerified ? 'text-emerald-700' : 'text-amber-700'}>
            {c.emailVerified ? '✓ Đã xác minh' : 'Chưa xác minh'}
          </span>
        </Row>
        <Row label="Trạng thái tài khoản">{STATUS_LABELS[c.status]}</Row>
        <Row label="Vai trò">
          <div className="flex flex-wrap gap-1.5">
            {c.roles.map(role => (
              <span key={role} className="rounded-full bg-blue-50 px-2.5 py-1 text-[10px] font-semibold text-blue-800 ring-1 ring-inset ring-blue-200">
                {ROLE_LABELS[role] ?? role}
              </span>
            ))}
          </div>
        </Row>
        <Row label="Ngày tạo tài khoản">{formatDate(c.createdAt)}</Row>
        <Row label="Đăng nhập gần nhất">{formatDate(c.lastLoginAt)}</Row>
      </dl>

      <div className="mt-6 border-t border-stone-100 pt-4">
        <p className="text-[10px] font-medium uppercase tracking-wide text-stone-400">Mã tài khoản</p>
        <p className="mt-2 break-all rounded-md bg-stone-50 px-3 py-2 font-mono text-[11px] text-stone-600">{c.id}</p>
      </div>
    </section>
  );
}
