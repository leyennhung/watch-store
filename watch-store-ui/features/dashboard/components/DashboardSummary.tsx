import { Boxes, ClipboardList, Clock3, PackageCheck } from 'lucide-react';
import type { DashboardOverview } from '../types/dashboard.type';
import { dashboardCount } from '../utils/dashboard-display';

export default function DashboardSummary({ summary }: { summary: DashboardOverview['summary'] }) {
  const change = summary.ordersChange;
  const cards = [
    { label: 'Đơn hàng hôm nay', value: summary.ordersToday, icon: ClipboardList,
      foot: change === 0 ? 'Bằng hôm qua' : (change > 0 ? 'Tăng ' : 'Giảm ') + dashboardCount.format(Math.abs(change)) + ' đơn so với hôm qua' },
    { label: 'Đơn chờ xử lý', value: summary.pendingOrders, icon: Clock3, foot: 'Chờ xác nhận hoặc chờ bàn giao' },
    { label: 'Tổng sản phẩm', value: summary.totalProducts, icon: Boxes,
      foot: dashboardCount.format(summary.totalVariants) + ' phiên bản' },
    { label: 'Tồn kho khả dụng', value: summary.availableStock, icon: PackageCheck,
      foot: dashboardCount.format(summary.stockAlertCount) + ' phiên bản cần chú ý' },
  ];
  return (
    <dl className="grid grid-cols-2 gap-3 xl:grid-cols-4">
      {cards.map(({ label, value, icon: Icon, foot }) => (
        <div key={label} className="min-w-0 rounded-xl border border-stone-200 bg-white p-3 sm:p-4">
          <dt className="flex items-start justify-between gap-1 text-xs font-medium text-stone-600">
            <span>{label}</span>
            <span className="rounded-lg bg-[#f4efe4] p-1.5 text-[#8a6a2d]"><Icon size={15} aria-hidden="true" /></span>
          </dt>
          <dd className="mt-2 font-display text-2xl font-semibold tabular-nums [overflow-wrap:anywhere] sm:text-3xl">
            {dashboardCount.format(value)}
          </dd>
          <dd className="mt-3 border-t border-stone-100 pt-2 text-[11px] text-stone-600">{foot}</dd>
        </div>
      ))}
    </dl>
  );
}
