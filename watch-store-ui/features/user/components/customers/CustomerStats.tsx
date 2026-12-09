
import type { AdminUser } from '@/features/user/types/admin-user.type';

type Props = {
  customers: AdminUser[];
  totalElements: number;
  loading: boolean;
};

function StatCard({
  label,
  value,
  foot,
  tone = 'text-[#0f1f3d]',
}: {
  label: string;
  value: number;
  foot: string;
  tone?: string;
}) {
  return (
    <div className="rounded-xl border border-stone-200 bg-white p-4">
      <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-stone-500">
        {label}
      </p>

      <p className={`mt-2 font-display text-3xl ${tone}`}>
        {value.toLocaleString('vi-VN')}
      </p>

      <p className="mt-3 border-t border-stone-100 pt-2 text-[11px] text-stone-500">
        {foot}
      </p>
    </div>
  );
}

export default function CustomerStats({
  customers,
  totalElements,
  loading,
}: Props) {
  const active = customers.filter(
    (customer) => customer.status === 'ACTIVE',
  ).length;

  const locked = customers.filter(
    (customer) => customer.status === 'LOCKED',
  ).length;

  const unverified = customers.filter(
    (customer) => !customer.emailVerified,
  ).length;

  const count = (value: number) => loading ? 0 : value;

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard
        label="Tổng khách hàng"
        value={count(totalElements)}
        foot="Tổng số tài khoản phù hợp bộ lọc"
      />

      <StatCard
        label="Đang hoạt động"
        value={count(active)}
        foot="Số tài khoản ACTIVE trên trang này"
        tone="text-emerald-700"
      />

      <StatCard
        label="Tài khoản bị khóa"
        value={count(locked)}
        foot="Số tài khoản LOCKED trên trang này"
        tone="text-red-600"
      />

      <StatCard
        label="Chưa xác minh email"
        value={count(unverified)}
        foot="Số tài khoản chưa xác minh trên trang này"
        tone="text-[#9a7b3c]"
      />
    </div>
  );
}
