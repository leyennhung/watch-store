/**
 * File : components/admin/inventory/InventoryStats.tsx
 * Dùng tại: /admin/inventory (4 thẻ thống kê đầu trang)
 * Mô tả: Tính số liệu trực tiếp từ danh sách tồn kho + phiếu kho (một kho).
 */
import { formatVND } from '@/lib/format';
import { levelOf, type Receipt, type StockRow } from '@/lib/admin-inventory';

// 1. Tách StatCard ra bên ngoài component chính
interface StatCardProps {
  label: string;
  big: string;
  unit: string;
  foot: string;
  tone?: string;
  alert?: boolean;
}

function StatCard({
  label,
  big,
  unit,
  foot,
  tone = 'text-[#0f1f3d]',
  alert = false,
}: StatCardProps) {
  return (
    <div
      className={`rounded-xl border bg-white p-4 ${
        alert ? 'border-red-200' : 'border-stone-200'
      }`}
    >
      <p
        className={`text-[10px] font-semibold uppercase tracking-[0.12em] ${
          alert ? 'text-red-600' : 'text-stone-500'
        }`}
      >
        {label}
      </p>
      <p className={`mt-2 font-display text-3xl ${tone}`}>
        {big}{' '}
        <span className="font-sans text-xs font-normal text-stone-500">
          {unit}
        </span>
      </p>
      <p className="mt-3 border-t border-stone-100 pt-2 text-[11px] text-stone-500">
        {foot}
      </p>
    </div>
  );
}

// 2. Component chính
export default function InventoryStats({
  rows,
  receipts,
  month,
}: {
  rows: StockRow[];
  receipts: Receipt[];
  month: string;
}) {
  const units = rows.reduce((n, r) => n + r.total, 0);
  const value = rows.reduce((n, r) => n + r.total * r.cost, 0);
  const out = rows.filter((r) => levelOf(r) === 'out').length;
  const low = rows.filter((r) => levelOf(r) === 'low').length;
  const doneIn = receipts.filter(
    (r) =>
      r.type === 'IN' &&
      r.status === 'COMPLETED' &&
      (r.completed_at ?? '').startsWith(month)
  );
  const importedUnits = doneIn.reduce(
    (n, r) => n + r.lines.reduce((a, l) => a + l.qty, 0),
    0
  );
  const open = receipts.filter((r) => r.status === 'PENDING');
  const pendingIn = open.filter((r) => r.type === 'IN').length;

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard
        label="Tổng chiếc trong kho"
        big={String(units)}
        unit="chiếc tồn kho"
        foot={`Giá trị tồn (giá vốn): ${formatVND(value)}`}
      />
      <StatCard
        label="Cảnh báo sắp hết hàng"
        big={String(out + low).padStart(2, '0')}
        unit="mẫu cần bổ sung"
        foot={`Hết hàng: ${out} · Sắp hết (≤ ngưỡng): ${low}`}
        tone="text-red-600"
        alert
      />
      <StatCard
        label="Hàng mới nhập tháng này"
        big={String(importedUnits)}
        unit="chiếc"
        foot={`${doneIn.length} phiếu nhập đã hoàn tất`}
      />
      <StatCard
        label="Phiếu đang chờ xử lý"
        big={String(open.length).padStart(2, '0')}
        unit="phiếu"
        foot={`Chờ nhập ${pendingIn} · chờ xuất ${open.length - pendingIn}`}
      />
    </div>
  );
}