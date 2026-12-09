import { ADMIN_ORDER_STATUS } from '@/features/orders/utils/admin-order-status';
import type { DashboardOverview } from '../types/dashboard.type';
import { dashboardCount, dashboardDate, panelClass } from '../utils/dashboard-display';

const series = [
  { key: 'newOrders', label: 'Đơn hàng mới', color: '#0f1f3d' },
  { key: 'completedOrders', label: 'Hoàn thành', color: '#c3984d' },
] as const;

const statusColors: Record<DashboardOverview['orderStatuses'][number]['status'], string> = {
  PENDING_PAYMENT: '#ab8858', PENDING_CONFIRMATION: '#dfb464', CONFIRMED: '#8b99aa',
  SHIPPING: '#0f1f3d', DELIVERED: '#39948a', COMPLETED: '#62917d', CANCELLED: '#bc666a',
  EXPIRED: '#a99e92', RETURNING: '#785487', RETURNED: '#99617f',
};

export function DashboardOrderTrend({ points }: { points: DashboardOverview['orderTrend'] }) {
  const max = Math.max(0, ...points.flatMap(point => [point.newOrders, point.completedOrders]));
  const step = Math.max(1, Math.ceil(max / 4));
  const maxTick = Math.max(step, Math.ceil(max / step) * step);
  const width = 530 / (points.length || 1);
  const bar = Math.min(width * 0.36, 21);
  const labelStep = Math.max(1, Math.ceil(points.length / 7));
  const y = (value: number) => 168 - value / maxTick * 146;

  return (
    <section className={panelClass}>
      <h2 className="font-display text-xl">Thống kê đơn hàng</h2>
      <p className="mt-1 text-xs text-stone-600">Đơn mới theo ngày đặt, đơn hoàn thành theo ngày hoàn tất.</p>
      {max > 0 ? (
        <svg viewBox="0 0 600 198" className="mt-4 block w-full" role="img" aria-label="Số đơn mới và số đơn hoàn thành theo ngày">
          {Array.from({ length: maxTick / step + 1 }, (_, i) => i * step).map(value => (
            <g key={value}>
              <line x1="50" x2="580" y1={y(value)} y2={y(value)} stroke="#e7e0d4" strokeDasharray={value ? '4 5' : undefined} />
              <text x="41" y={y(value) + 4} textAnchor="end" fill="#57534e" fontSize="12">{dashboardCount.format(value)}</text>
            </g>
          ))}
          {points.map((point, index) => {
            const center = 50 + (index + 0.5) * width;
            return (
              <g key={point.date}>
                <title>{dashboardDate(point.date) + ' · ' + point.newOrders + ' đơn mới · ' + point.completedOrders + ' đơn hoàn thành'}</title>
                <rect x={50 + index * width} y="22" width={width} height="146" fill="transparent" />
                {series.map((item, position) => (
                  <rect key={item.key} x={center + (position === 0 ? -bar - 0.5 : 0.5)}
                    y={y(point[item.key])} width={bar} height={168 - y(point[item.key])} rx={Math.min(2, bar / 3)} fill={item.color} />
                ))}
                {index % labelStep === 0 && (
                  <text x={center} y="188" textAnchor="middle" fill="#57534e" fontSize="12">{dashboardDate(point.date).slice(0, 5)}</text>
                )}
              </g>
            );
          })}
        </svg>
      ) : <p className="py-12 text-center text-sm text-stone-500">Chưa có đơn mới hoặc đơn hoàn thành trong kỳ.</p>}
      {max > 0 && <ul className="mt-2 flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs text-stone-600">
        {series.map(item => <li key={item.key} className="flex items-center gap-2">
          <span aria-hidden="true" className="size-2 rounded-sm" style={{ background: item.color }} />{item.label}
        </li>)}
      </ul>}
    </section>
  );
}

export function DashboardOrderStatuses({ statuses }: { statuses: DashboardOverview['orderStatuses'] }) {
  const total = statuses.reduce((sum, row) => sum + row.count, 0);
  const slices = statuses.map((row, index) => {
    const share = row.count / (total || 1);
    const start = statuses.slice(0, index).reduce((sum, item) => sum + item.count, 0) * 100 / (total || 1);
    const color = statusColors[row.status] ?? '#78716c';
    return { ...row, color, stop: color + ' ' + start + '% ' + (start + share * 100) + '%' };
  });

  return (
    <section className={panelClass}>
      <h2 className="font-display text-xl">Trạng thái đơn hàng</h2>
      <p className="mt-1 text-xs text-stone-600">Trạng thái hiện tại của các đơn đặt trong kỳ.</p>
      {total ? (
        <div className="mt-5 flex flex-wrap items-center justify-center gap-4">
          <div aria-hidden="true" className="grid size-36 shrink-0 place-items-center rounded-full"
            style={{ background: 'conic-gradient(' + slices.map(slice => slice.stop).join(', ') + ')' }}>
            <div className="grid size-28 place-content-center rounded-full bg-white text-center">
              <span className="font-display text-2xl font-semibold">{dashboardCount.format(total)}</span>
              <span className="text-[11px] text-stone-600">Đơn hàng</span>
            </div>
          </div>
          <ul className="min-w-32 flex-1 space-y-2 text-xs">
            {slices.map(row => (
              <li key={row.status} className="flex items-start justify-between gap-2">
                <span className="flex items-center gap-2 text-stone-600">
                  <span aria-hidden="true" className="size-2 shrink-0 rounded-sm" style={{ background: row.color }} />
                  {ADMIN_ORDER_STATUS[row.status]?.label ?? row.status}
                </span>
                <strong className="tabular-nums">{dashboardCount.format(row.count)}</strong>
              </li>
            ))}
          </ul>
        </div>
      ) : <p className="py-12 text-center text-sm text-stone-500">Chưa có đơn đặt trong kỳ.</p>}
    </section>
  );
}
