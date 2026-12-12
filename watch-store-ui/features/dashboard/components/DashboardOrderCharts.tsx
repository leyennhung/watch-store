import { useState, type ReactNode } from 'react';
import { ADMIN_ORDER_STATUS } from '@/features/orders/utils/admin-order-status';
import type { DashboardOverview } from '../types/dashboard.type';
import { dashboardCount, dashboardDate, panelClass } from '../lib/dashboard-display';

const series = [
  { key: 'newOrders', label: 'Đơn hàng mới', color: '#0f1f3d' },
  { key: 'completedOrders', label: 'Hoàn thành', color: '#c3984d' },
] as const;

const statusColors: Record<DashboardOverview['orderStatuses'][number]['status'], string> = {
  PENDING_PAYMENT: '#ab8858', PENDING_CONFIRMATION: '#dfb464', CONFIRMED: '#8b99aa',
  SHIPPING: '#0f1f3d', DELIVERED: '#39948a', COMPLETED: '#62917d', CANCELLED: '#bc666a',
  EXPIRED: '#a99e92', RETURNING: '#785487', RETURNED: '#99617f',
};

type Point = { x: number; y: number };

function ChartTooltip({ point, title, children }: { point: Point; title: string; children: ReactNode }) {
  const left = Math.max(8, Math.min(point.x + 12, window.innerWidth - 208));
  const below = point.y < 120;
  return (
    <div role="tooltip" className="pointer-events-none fixed z-40 w-[200px] rounded-xl border border-stone-200 bg-white/95 p-3 text-xs text-[#0f1f3d] shadow-xl backdrop-blur"
      style={{ left, top: point.y + (below ? 12 : -12), transform: below ? undefined : 'translateY(-100%)' }}>
      <p className="mb-2 font-semibold">{title}</p>
      {children}
    </div>
  );
}

function ColorDot({ color }: { color: string }) {
  return <span aria-hidden="true" className="size-2 shrink-0 rounded-sm" style={{ background: color }} />;
}

const percent = new Intl.NumberFormat('vi-VN', { style: 'percent', maximumFractionDigits: 1 });

export function DashboardOrderTrend({ points }: { points: DashboardOverview['orderTrend'] }) {
  const [hover, setHover] = useState<(Point & { date: string }) | null>(null);
  const active = points.find(point => point.date === hover?.date);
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
        <svg viewBox="0 0 600 198" className="mt-4 block w-full" role="img" aria-label="Số đơn mới và số đơn hoàn thành theo ngày"
          onPointerLeave={() => setHover(null)}>
          {Array.from({ length: maxTick / step + 1 }, (_, i) => i * step).map(value => (
            <g key={value}>
              <line x1="50" x2="580" y1={y(value)} y2={y(value)} stroke="#e7e0d4" strokeDasharray={value ? '4 5' : undefined} />
              <text x="41" y={y(value) + 4} textAnchor="end" fill="#57534e" fontSize="12">{dashboardCount.format(value)}</text>
            </g>
          ))}
          {points.map((point, index) => {
            const center = 50 + (index + 0.5) * width;
            return (
              <g key={point.date} onPointerMove={event => setHover({ date: point.date, x: event.clientX, y: event.clientY })}
                onPointerLeave={() => setHover(null)}>
                <rect x={50 + index * width} y="22" width={width} height="146" fill={active?.date === point.date ? '#f8f4eb' : 'transparent'} />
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
      {hover && active && max > 0 && (
        <ChartTooltip point={hover} title={dashboardDate(active.date)}>
          <dl className="space-y-1.5">
            {series.map(item => (
              <div key={item.key} className="flex items-center justify-between gap-2">
                <dt className="flex items-center gap-2 text-stone-600"><ColorDot color={item.color} />{item.label}</dt>
                <dd className="font-semibold tabular-nums">{dashboardCount.format(active[item.key])}</dd>
              </div>
            ))}
          </dl>
        </ChartTooltip>
      )}
      {max > 0 && <ul className="mt-2 flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs text-stone-600">
        {series.map(item => <li key={item.key} className="flex items-center gap-2">
          <span aria-hidden="true" className="size-2 rounded-sm" style={{ background: item.color }} />{item.label}
        </li>)}
      </ul>}
    </section>
  );
}

export function DashboardOrderStatuses({ statuses }: { statuses: DashboardOverview['orderStatuses'] }) {
  const [hover, setHover] = useState<(Point & { status: string }) | null>(null);
  const total = statuses.reduce((sum, row) => sum + row.count, 0);
  const slices = statuses.map((row, index) => {
    const share = row.count / (total || 1);
    const start = statuses.slice(0, index).reduce((sum, item) => sum + item.count, 0) * 100 / (total || 1);
    const color = statusColors[row.status] ?? '#78716c';
    const end = start + share * 100;
    return { ...row, color, end, share, stop: color + ' ' + start + '% ' + end + '%' };
  });
  const active = slices.find(row => row.status === hover?.status);

  return (
    <section className={panelClass}>
      <h2 className="font-display text-xl">Trạng thái đơn hàng</h2>
      <p className="mt-1 text-xs text-stone-600">Trạng thái hiện tại của các đơn đặt trong kỳ.</p>
      {total ? (
        <div className="mt-5 flex flex-wrap items-center justify-center gap-4">
          <div role="img" aria-label="Tỷ lệ trạng thái đơn hàng"
            onPointerLeave={() => setHover(null)}
            onPointerMove={event => {
              const box = event.currentTarget.getBoundingClientRect();
              const x = event.clientX - box.left - box.width / 2;
              const y = event.clientY - box.top - box.height / 2;
              if (Math.hypot(x, y) > box.width / 2 || (event.target as HTMLElement).closest('[data-donut-hole]')) {
                setHover(null);
                return;
              }
              const angle = (Math.atan2(x, -y) * 180 / Math.PI + 360) % 360;
              const slice = slices.find(row => row.count > 0 && angle / 3.6 < row.end);
              setHover(slice ? { status: slice.status, x: event.clientX, y: event.clientY } : null);
            }}
            className="grid size-36 shrink-0 place-items-center rounded-full"
            style={{ background: 'conic-gradient(' + slices.map(slice => slice.stop).join(', ') + ')' }}>
            <div data-donut-hole className="grid size-28 place-content-center rounded-full bg-white text-center">
              <span className="font-display text-2xl font-semibold">{dashboardCount.format(total)}</span>
              <span className="text-[11px] text-stone-600">Đơn hàng</span>
            </div>
          </div>
          <ul className="min-w-32 flex-1 space-y-2 text-xs">
            {slices.map(row => (
              <li key={row.status} className="flex items-start justify-between gap-2"
                onPointerMove={event => setHover({ status: row.status, x: event.clientX, y: event.clientY })}
                onPointerLeave={() => setHover(null)}>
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
      {hover && active && total > 0 && (
        <ChartTooltip point={hover} title={ADMIN_ORDER_STATUS[active.status]?.label ?? active.status}>
          <p className="flex items-center gap-2 tabular-nums text-stone-600">
            <ColorDot color={active.color} />
            <span>{dashboardCount.format(active.count)} đơn · <strong className="text-[#0f1f3d]">{percent.format(active.share)}</strong></span>
          </p>
        </ChartTooltip>
      )}
    </section>
  );
}
