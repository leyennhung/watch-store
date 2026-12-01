import { ClipboardList, Clock3, Truck, Wallet } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { AdminOrderListResponse } from '../../types/order-admin.type';
import { formatOrderPrice } from '../../utils/order-format';

type StatCardProps = {
  label: string;
  value: string;
  foot?: string;
  icon: LucideIcon;
  tone?: string;
};

function StatCard({ label, value, foot, icon: Icon, tone = 'text-[#0f1f3d]' }: StatCardProps) {
  return (
    <div title={foot} className="flex min-w-0 items-center gap-3 rounded-lg border border-stone-200 bg-white px-3 py-3">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-[#f6f2e9] text-[#9a7b3c]">
        <Icon size={18} strokeWidth={1.7} />
      </div>
      <div className="min-w-0">
        <p className="truncate text-[10px] font-medium text-stone-500">{label}</p>
        <p className={`mt-0.5 font-display text-xl leading-tight ${tone}`}>{value}</p>
      </div>
    </div>
  );
}

type Props = {
  orders: AdminOrderListResponse[];
  totalElements: number;
};

export default function AdminOrderStats({ orders, totalElements }: Props) {
  const pending = orders.filter(o => o.status === 'PENDING_CONFIRMATION').length;
  const shipping = orders.filter(o => o.status === 'SHIPPING').length;
  const totalAmount = orders.reduce((sum, o) => sum + o.totalAmount, 0);

  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard icon={ClipboardList} label="Tổng kết quả" value={String(totalElements)} foot="Tổng số đơn theo bộ lọc hiện tại" />
      <StatCard icon={Clock3} label="Chờ xác nhận" value={String(pending).padStart(2, '0')} foot="Số đơn trong trang hiện tại" tone="text-orange-700" />
      <StatCard icon={Truck} label="Đang vận chuyển" value={String(shipping).padStart(2, '0')} foot="Số đơn trong trang hiện tại" />
      <StatCard icon={Wallet} label="Giá trị đơn hàng" value={formatOrderPrice(totalAmount)} foot="Tổng giá trị trong trang hiện tại" />
    </div>
  );
}

function formatCompactPrice(value: number): string {
  const format = (n: number) => n.toLocaleString('vi-VN', { maximumFractionDigits: 1 });
  if (value >= 1e9) return `${format(value / 1e9)} Tỷ`;
  if (value >= 1e6) return `${format(value / 1e6)} Tr`;
  if (value >= 1e3) return `${format(value / 1e3)} Nghìn`;

  return formatOrderPrice(value);
}