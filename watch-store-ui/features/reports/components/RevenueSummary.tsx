import type { RevenueReport } from '../types/revenue-report.type';
import { reportCount } from '../utils/revenue-display';

type StatCardProps = {
  label: string;
  value: number | null;
  unit: string;
  foot: string;
  tone?: string;
};

function StatCard({ label, value, unit, foot, tone = 'text-[#0f1f3d]' }: StatCardProps) {
  return (
    <div className="min-w-0 rounded-xl border border-stone-200 bg-white p-4">
      <dt className="text-[10px] font-semibold uppercase tracking-[0.15em] text-stone-500">{label}</dt>
      <dd className={'mt-2 font-display text-3xl tabular-nums [overflow-wrap:anywhere] ' + tone}>
        {value == null ? '—' : reportCount.format(value)}{' '}
        {value != null && <span className="font-sans text-xs font-normal text-stone-500">{unit}</span>}
      </dd>
      <dd className="mt-3 border-t border-stone-100 pt-2 text-[11px] text-stone-500">{foot}</dd>
    </div>
  );
}

export default function RevenueSummary({ summary }: { summary: RevenueReport['summary'] }) {
  return (
    <>
      <dl className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Doanh thu" value={summary.netRevenue} unit="₫" foot="Doanh thu thuần trong kỳ" />
        <StatCard label="Giá vốn" value={summary.costOfGoodsSold} unit="₫" foot="Giá vốn của hàng đã bán" />
        <StatCard label="Lợi nhuận" value={summary.grossProfit} unit="₫" foot="Doanh thu thuần trừ giá vốn"
          tone={summary.grossProfit != null && summary.grossProfit < 0 ? 'text-red-700' : 'text-[#8a6a2d]'} />
        <StatCard label="Đơn hoàn thành" value={summary.completedOrders} unit="đơn" foot="Số đơn hoàn thành trong kỳ" />
      </dl>
      {summary.costStatus !== 'KNOWN' && <p className="rounded-lg bg-[#f4efe4] px-4 py-3 text-sm text-stone-700">
        {summary.costStatus === 'INCOMPLETE'
          ? 'Thiếu giá vốn cho ' + reportCount.format(summary.missingCostUnits) + ' sản phẩm đã bán. Dấu — biểu thị số liệu chưa đủ.'
          : 'Giá vốn và lợi nhuận có phần ước tính theo giá vốn bình quân hiện tại.'}
      </p>}
    </>
  );
}
