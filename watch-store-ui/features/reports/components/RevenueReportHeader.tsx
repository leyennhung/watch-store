import AdminPageTitle from '@/components/admin/AdminPageTitle';
import { Download } from 'lucide-react';
import type { RevenueReport } from '../types/revenue-report.type';
import { paymentLabels } from '../utils/revenue-display';

const primary = 'inline-flex items-center justify-center gap-2 rounded-md bg-[#e3bd70] px-4 py-2.5 text-sm font-semibold text-[#0f1f3d] hover:bg-[#f4d69f] disabled:opacity-50';

function exportReport(report: RevenueReport) {
  const rows = [
    ['Từ ngày', report.from, 'Đến ngày', report.to, 'Tiền tệ', report.currency],
    ['Doanh thu', 'Giá vốn', 'Lợi nhuận', 'Đơn hoàn thành', 'Chất lượng giá vốn'],
    [report.summary.netRevenue, report.summary.costOfGoodsSold, report.summary.grossProfit, report.summary.completedOrders, report.summary.costStatus],
    [],
    ['Thời điểm', 'Doanh thu thuần', 'Giá vốn', 'Lợi nhuận gộp', 'Chất lượng giá vốn'],
    ...report.trend.map(row => [row.date, row.netRevenue, row.costOfGoodsSold, row.grossProfit, row.costStatus]),
    [],
    ['Thương hiệu', 'Doanh thu thuần'],
    ...report.byBrand.map(row => [row.brandName, row.netRevenue]),
    [],
    ['Phương thức thanh toán', 'Số tiền đã thu'],
    ...report.byPaymentMethod.map(row => [paymentLabels[row.paymentMethod] ?? row.paymentMethod, row.collectedAmount]),
    [],
    ['Sản phẩm', 'SKU', 'Số lượng bán', 'Doanh thu thuần', 'Giá vốn', 'Lợi nhuận gộp', 'Chất lượng giá vốn'],
    ...report.topProducts.map(row => [row.productName, row.sku, row.quantitySold, row.netRevenue, row.costOfGoodsSold, row.grossProfit, row.costStatus]),
  ];
  const csv = rows.map(row => row.map(value => {
    const text = String(value ?? '');
    const safe = typeof value === 'string' && /^(?:[\s\uFEFF]*[=+@-]|[\t\r\n])/.test(text) ? "'" + text : text;
    return '"' + safe.replaceAll('"', '""') + '"';
  }).join(',')).join('\r\n');
  const url = URL.createObjectURL(new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'doanh-thu-' + report.from + '-' + report.to + '.csv';
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function RevenueReportHeader({ report, busy }: {
  report: RevenueReport | undefined;
  busy: boolean;
}) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="text-[11px] text-stone-500">ADMIN / BÁO CÁO & THỐNG KÊ / <b className="text-[#9a7b3c]">DOANH THU</b></p>
        <AdminPageTitle section="Báo cáo &amp; thống kê" className="mt-2">Thống kê doanh thu</AdminPageTitle>
      </div>
      <button type="button" className={primary} disabled={!report || busy}
        onClick={() => { if (report) exportReport(report); }}>
        <Download size={16} aria-hidden="true" /> Xuất báo cáo (CSV)
      </button>
    </header>
  );
}
