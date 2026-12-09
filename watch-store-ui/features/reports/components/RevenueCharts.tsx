import { useId, useState, type ReactNode } from 'react';
import type { RevenuePoint, RevenueReport } from '../types/revenue-report.type';
import { money, paymentLabels, reportPanelClass } from '../utils/revenue-display';

const colors = ['#0f1f3d', '#aa7932', '#18776f', '#5b72a3', '#915b83', '#b25843', '#708355', '#82745e'];
const curves = [
  { key: 'netRevenue', label: 'Doanh thu', color: colors[0] },
  { key: 'costOfGoodsSold', label: 'Giá vốn', color: colors[3] },
  { key: 'grossProfit', label: 'Lợi nhuận', color: colors[1] },
] as const;
const tooltip = 'pointer-events-none absolute z-10 rounded-xl border border-stone-200/80 bg-white/95 p-3 text-left text-xs text-[#0f1f3d] shadow-xl shadow-stone-900/10 backdrop-blur';
const shortNumber = new Intl.NumberFormat('vi-VN', { notation: 'compact', maximumFractionDigits: 1 });
const percent = new Intl.NumberFormat('vi-VN', { style: 'percent', maximumFractionDigits: 1 });
const Empty = ({ text }: { text: string }) => (
  <p className="mt-4 grid h-48 place-items-center rounded-xl border border-dashed border-stone-200 text-sm text-stone-500">{text}</p>
);

type XY = [number, number];
// Đường cong mượt kiểu monotone: không vọt quá giá trị thật giữa hai điểm.
function smoothPath(pts: XY[]) {
  if (pts.length < 3) return pts.map(([px, py], i) => (i ? 'L' : 'M') + px + ' ' + py).join(' ');
  const d = pts.slice(1).map(([px, py], i) => (py - pts[i][1]) / (px - pts[i][0]));
  const m = pts.map((_, i) => i === 0 ? d[0] : i === pts.length - 1 ? d[i - 1]
    : d[i - 1] * d[i] <= 0 ? 0 : 2 / (1 / d[i - 1] + 1 / d[i]));
  return pts.reduce((path, [px, py], i) => {
    if (!i) return 'M' + px + ' ' + py;
    const [ox, oy] = pts[i - 1];
    const dx = (px - ox) / 3;
    return path + ` C${ox + dx} ${oy + m[i - 1] * dx} ${px - dx} ${py - m[i] * dx} ${px} ${py}`;
  }, '');
}

function TrendChart({ points, monthly }: { points: RevenuePoint[]; monthly: boolean }) {
  const gradientId = useId();
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [pointer, setPointer] = useState<{ x: number; y: number; above: boolean } | null>(null);
  if (!points.length) return <Empty text="Chưa có dữ liệu xu hướng." />;

  const values = points.flatMap(point => curves.map(curve => point[curve.key]).filter(value => value != null));
  const min = Math.min(0, ...values);
  const max = Math.max(0, ...values);
  const tickSize = 10 ** Math.floor(Math.log10(Math.max((max - min) / 4, 1)));
  const interval = Math.ceil((max - min) / (4 * tickSize)) * tickSize || 1;
  const low = Math.floor(min / interval) * interval;
  const high = Math.ceil(max / interval) * interval || interval;
  const ticks = Array.from({ length: (high - low) / interval + 1 }, (_, index) => high - index * interval);
  const x = (index: number) => points.length === 1 ? 420 : 77 + index * 695 / (points.length - 1);
  const y = (value: number) => 20 + (high - value) * 211 / (high - low);
  const step = Math.max(1, Math.ceil((points.length - 1) / 5));
  const index = Math.min(selectedIndex ?? points.length - 1, points.length - 1);
  const point = points[index];
  const formatDate = (date: string) => monthly
    ? date.slice(5, 7) + '/' + date.slice(0, 4)
    : date.slice(8, 10) + '/' + date.slice(5, 7) + '/' + date.slice(0, 4);
  const axisDate = (date: string) => monthly ? date.slice(5, 7) + '/' + date.slice(2, 4) : date.slice(8, 10) + '/' + date.slice(5, 7);
  // Tách mỗi đường thành các đoạn liên tục (bỏ qua điểm null) rồi vẽ cong mượt.
  const segments = (key: (typeof curves)[number]['key']) => points.reduce<XY[][]>((runs, row, position) => {
    const value = row[key];
    if (value == null) return runs;
    if (position === 0 || points[position - 1][key] == null) runs.push([]);
    runs[runs.length - 1].push([x(position), y(value)]);
    return runs;
  }, []);
  const revenuePath = smoothPath(points.map((row, position): XY => [x(position), y(row.netRevenue)]));

  return (
    <>
      <ul className="mt-4 flex flex-wrap justify-end gap-x-5 gap-y-2 text-xs text-stone-600">
        {curves.map(curve => (
          <li key={curve.key} className="flex items-center gap-2">
            <svg width="20" height="8" aria-hidden="true">
              <line x1="1" x2="19" y1="4" y2="4" stroke={curve.color} strokeWidth="2.5" strokeLinecap="round"
                strokeDasharray={curve.key === 'costOfGoodsSold' ? '4 4' : undefined} />
            </svg>
            {curve.label}
          </li>
        ))}
      </ul>
      <div className="relative mt-2">
        <svg viewBox="0 0 800 264" className="block w-full cursor-crosshair select-none overflow-visible" role="img"
          aria-label="Xu hướng doanh thu, giá vốn và lợi nhuận gộp"
          onPointerLeave={() => setPointer(null)}
          onPointerMove={event => {
            if (event.pointerType === 'touch') return;
            const box = event.currentTarget.getBoundingClientRect();
            const localX = event.clientX - box.left;
            const localY = event.clientY - box.top;
            const relativeX = (localX * 800 / box.width - 77) / 695;
            setPointer({ x: localX, y: localY, above: localY > box.height / 2 });
            setSelectedIndex(Math.max(0, Math.min(points.length - 1, Math.round(relativeX * (points.length - 1)))));
          }}>
          <defs>
            <linearGradient id={gradientId} x1="0" x2="0" y1="0%" y2="100%">
              <stop offset="0%" stopColor={colors[0]} stopOpacity=".22" />
              <stop offset="70%" stopColor={colors[0]} stopOpacity=".04" />
              <stop offset="100%" stopColor={colors[0]} stopOpacity="0" />
            </linearGradient>
            <linearGradient id={gradientId + 'guide'} x1="0" x2="0" y1="0%" y2="100%">
              <stop offset="0%" stopColor="#b5a484" stopOpacity="0" />
              <stop offset="100%" stopColor="#b5a484" stopOpacity=".9" />
            </linearGradient>
            <filter id={gradientId + 'glow'} x="-5%" y="-20%" width="110%" height="140%">
              <feDropShadow dx="0" dy="6" stdDeviation="5" floodColor={colors[0]} floodOpacity=".18" />
            </filter>
          </defs>
          {ticks.map(value => (
            <g key={value}>
              <line x1="77" x2="772" y1={y(value)} y2={y(value)} stroke={value === 0 ? '#d6cebf' : '#f0ebe3'} />
              <text x="64" y={y(value) + 4} textAnchor="end" fill="#a8a29e" fontSize="12">{shortNumber.format(value)}</text>
            </g>
          ))}
          {points.length > 1 && (
            <path d={revenuePath + ' L' + x(points.length - 1) + ' ' + y(0) + ' L' + x(0) + ' ' + y(0) + ' Z'} fill={'url(#' + gradientId + ')'} />
          )}
          <line x1={x(index)} x2={x(index)} y1="20" y2="231" stroke={'url(#' + gradientId + 'guide)'} strokeWidth="1.5" />
          {curves.map(curve => {
            const main = curve.key === 'netRevenue';
            return (
              <path key={curve.key} d={segments(curve.key).map(smoothPath).join(' ')} fill="none" stroke={curve.color}
                strokeWidth={main ? '3' : '2'} strokeOpacity={main ? 1 : .85} filter={main ? 'url(#' + gradientId + 'glow)' : undefined}
                strokeDasharray={curve.key === 'costOfGoodsSold' ? '6 5' : undefined}
                vectorEffect="non-scaling-stroke" strokeLinejoin="round" strokeLinecap="round" />
            );
          })}
          {curves.map(curve => {
            const current = point[curve.key];
            return current == null ? null : (
              <g key={curve.key}>
                <circle cx={x(index)} cy={y(current)} r="11" fill={curve.color} opacity=".12" />
                <circle cx={x(index)} cy={y(current)} r="5" fill="white" stroke={curve.color} strokeWidth="2.5" />
              </g>
            );
          })}
          {points.map((row, position) => position % step === 0 || position === points.length - 1 && position % step >= step / 2 ? (
            <text key={row.date} x={x(position)} y="256" textAnchor="middle" fontSize="12" fill="#a8a29e">{axisDate(row.date)}</text>
          ) : null)}
          {pointer && (
            <g>
              <rect x={x(index) - 30} y="240" width="60" height="22" rx="11" fill={colors[0]} />
              <text x={x(index)} y="255" textAnchor="middle" fontSize="12" fontWeight="600" fill="white">{axisDate(point.date)}</text>
            </g>
          )}
        </svg>
        {pointer && (
          <div role="tooltip"
            className="pointer-events-none absolute z-10 w-56 max-w-full rounded-xl bg-[#0f1f3d] p-3 text-left text-xs text-white shadow-2xl shadow-[#0f1f3d]/30"
            style={{
              left: 'clamp(0px, ' + (pointer.x + 14) + 'px, calc(100% - min(14rem, 100%)))',
              top: pointer.y + (pointer.above ? -12 : 14),
              transform: pointer.above ? 'translateY(-100%)' : undefined,
            }}>
            <p className="text-[11px] font-medium uppercase tracking-wider text-white/60">
              {monthly ? 'Tháng ' : 'Ngày '}{formatDate(point.date)}
            </p>
            <dl className="mt-2.5 space-y-2">
              {curves.map(curve => (
                <div key={curve.key} className="flex flex-wrap items-center justify-between gap-x-3">
                  <dt className="flex items-center gap-2 text-white/75">
                    <span className="size-2 rounded-full ring-2 ring-white/20"
                      style={{ background: curve.key === 'netRevenue' ? '#e3bd70' : curve.color }} />{curve.label}
                  </dt>
                  <dd className="font-semibold tabular-nums">{money(point[curve.key])}</dd>
                </div>
              ))}
            </dl>
          </div>
        )}
      </div>
    </>
  );
}

function BreakdownChart({ rows }: { rows: { id: string; name: string; amount: number }[] }) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [pointer, setPointer] = useState<{ x: number; y: number } | null>(null);
  const visibleRows = rows.filter(row => row.amount > 0);
  const total = visibleRows.reduce((sum, row) => sum + row.amount, 0);
  if (!total) return <Empty text="Chưa có dữ liệu." />;
  const slices = visibleRows.map((row, index) => {
    const start = visibleRows.slice(0, index).reduce((sum, previous) => sum + previous.amount, 0) * 100 / total;
    const end = start + row.amount * 100 / total;
    const color = colors[index % colors.length];
    return { ...row, color, end, share: row.amount / total, stop: color + ' ' + start + '% ' + end + '%' };
  });
  const active = slices.find(slice => slice.id === activeId);

  return (
    <div className="mt-5 flex flex-wrap items-center justify-center gap-6 xl:gap-8">
      <div className="relative">
        <div role="img" aria-label="Biểu đồ tròn" onPointerLeave={() => { setActiveId(null); setPointer(null); }}
          onPointerMove={event => {
            const box = event.currentTarget.getBoundingClientRect();
            setPointer({ x: event.clientX - box.left, y: event.clientY - box.top });
            const x = event.clientX - box.left - box.width / 2;
            const y = event.clientY - box.top - box.height / 2;
            if (Math.hypot(x, y) > box.width / 2 || (event.target as HTMLElement).closest('[data-donut-hole]')) {
              setActiveId(null);
              return;
            }
            // Conic gradient bắt đầu ở hướng 12 giờ và chạy theo chiều kim đồng hồ.
            const angle = (Math.atan2(x, -y) * 180 / Math.PI + 360) % 360;
            setActiveId(slices.find(slice => angle / 3.6 < slice.end)?.id ?? slices.at(-1)?.id ?? null);
          }}
          className="grid size-44 shrink-0 place-items-center rounded-full shadow-[0_8px_24px_-12px_rgba(15,31,61,.35)] sm:size-48 2xl:size-52"
          style={{ background: 'conic-gradient(' + slices.map(slice => slice.stop).join(', ') + ')' }}>
          <span data-donut-hole
            className="grid size-32 place-content-center gap-0.5 rounded-full bg-white text-center font-display text-xl font-semibold shadow-[inset_0_0_0_6px_#faf7f0] sm:size-36 2xl:size-40">
            {shortNumber.format(total)} ₫
            <span className="font-sans text-[10px] font-medium uppercase tracking-widest text-stone-400">Tổng cộng</span>
          </span>
        </div>
        {active && (
          <div role="tooltip" className={tooltip + ' w-44'}
            style={pointer
              ? { left: pointer.x, top: pointer.y, transform: 'translate(-50%, calc(-100% - 14px))' }
              : { left: '50%', bottom: 8, transform: 'translateX(-50%)' }}>
            <p className="flex items-center gap-2 font-semibold [overflow-wrap:anywhere]">
              <span className="size-2 shrink-0 rounded-full" style={{ background: active.color }} />{active.name}
            </p>
            <p className="mt-1.5 tabular-nums text-stone-600">{money(active.amount)} · <strong className="text-[#0f1f3d]">{percent.format(active.share)}</strong></p>
          </div>
        )}
      </div>
      <ul className="group min-w-48 flex-1 space-y-1 text-xs" data-has-active={!!activeId}>
        {slices.map(row => (
          <li key={row.id} data-active={activeId === row.id}
            onPointerEnter={() => setActiveId(row.id)} onPointerLeave={() => setActiveId(null)}
            className="rounded-lg px-2.5 py-2 transition group-data-[has-active=true]:opacity-50 data-[active=true]:bg-[#faf7f0] data-[active=true]:!opacity-100">
            <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
              <span className="flex min-w-0 items-center gap-2 font-medium [overflow-wrap:anywhere]">
                <span className="size-2.5 shrink-0 rounded-full" style={{ background: row.color }} />{row.name}
              </span>
              <span className="font-semibold tabular-nums">
                {money(row.amount)} <span className="font-normal text-stone-500">· {percent.format(row.share)}</span>
              </span>
            </div>
            <div aria-hidden="true" className="mt-1.5 h-1 overflow-hidden rounded-full bg-stone-100">
              <div className="h-full rounded-full" style={{ width: row.share * 100 + '%', background: row.color }} />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Panel({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return (
    <section className={reportPanelClass}>
      <h2 className="font-display text-xl">{title}</h2>
      {description && <p className="mt-1 text-xs text-stone-500">{description}</p>}
      {children}
    </section>
  );
}

export default function RevenueCharts({ report }: { report: RevenueReport }) {
  const firstBrands = report.byBrand.slice(0, 6).map(row => ({ id: String(row.brandId), name: row.brandName, amount: row.netRevenue }));
  const other = report.byBrand.slice(6).reduce((sum, row) => sum + row.netRevenue, 0);
  const brands = other ? [...firstBrands, { id: 'other', name: 'Khác', amount: other }] : firstBrands;
  const payments = report.byPaymentMethod.map(row => ({
    id: row.paymentMethod,
    name: paymentLabels[row.paymentMethod] ?? row.paymentMethod,
    amount: row.collectedAmount,
  }));

  return (
    <>
      <Panel title="Xu hướng doanh thu và lợi nhuận">
        <TrendChart points={report.trend} monthly={report.granularity === 'MONTH'} />
      </Panel>
      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="Doanh thu theo thương hiệu" description="Doanh thu thuần của 6 thương hiệu dẫn đầu, phần còn lại gộp vào “Khác”.">
          <BreakdownChart rows={brands} />
        </Panel>
        <Panel title="Phương thức thanh toán" description="Số tiền đã thu theo phương thức thanh toán.">
          <BreakdownChart rows={payments} />
        </Panel>
      </div>
    </>
  );
}