/**
 * File : components/admin/inventory/StockTable.tsx
 * Dùng tại: /admin/inventory — tab "Tồn kho hiện tại"
 * Mô tả: Bảng tồn kho theo sản phẩm (thuần hiển thị) - MỘT KHO DUY NHẤT.
 */
import { formatVND } from '@/lib/format';
import { levelOf, WAREHOUSE_NAME, type StockLevel, type StockRow } from '@/lib/admin-inventory';

type Props = {
  rows: StockRow[];
  onIn: (r: StockRow) => void;
  onOut: (r: StockRow) => void;
  onSettings: (r: StockRow) => void;
};

const LV: Record<StockLevel, { t: string; cls: string }> = {
  ok: { t: 'Ổn định', cls: 'bg-emerald-100 text-emerald-800' },
  low: { t: 'Sắp hết hàng', cls: 'bg-amber-100 text-amber-800' },
  out: { t: 'Hết hàng', cls: 'bg-red-100 text-red-700' },
};

const LevelBadge = ({ level }: { level: StockLevel }) => (
  <span className={`inline-block rounded px-2.5 py-1 text-[10px] font-semibold uppercase ${LV[level].cls}`}>
    {LV[level].t}
  </span>
);

export default function StockTable({ rows, onIn, onOut, onSettings }: Props) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[980px] text-left text-xs">
        <thead>
          <tr className="border-b border-stone-200 bg-[#f6f2e9] text-[10px] uppercase tracking-wider text-stone-500">
            {['Sản phẩm & mã SKU', 'Dòng / bộ máy', 'Vị trí kho', 'Giá vốn / niêm yết', 'Tồn khả dụng', 'Tình trạng', 'Thao tác'].map((h) => (
              <th key={h} className="px-3 py-3 font-semibold">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => {
            const lv = levelOf(r);
            return (
              <tr key={r.id} className="border-b border-stone-100 align-top hover:bg-[#fbf8f2]">
                <td className="px-3 py-4">
                  <div className="flex gap-3">
                    <div className="h-12 w-12 shrink-0 overflow-hidden rounded bg-stone-100">
                      {r.image && <img src={r.image} alt="" className="h-full w-full object-cover" />}
                    </div>
                    <span className="min-w-0">
                      <b className="block font-display text-sm leading-snug text-[#0f1f3d]">{r.name}</b>
                      <span className="text-[10px] text-stone-500">SKU: {r.sku}</span>
                      {r.colors.length > 0 && (
                        <span className="mt-1 flex gap-1">
                          {r.colors.map((c) => (
                            <span key={c.id} title={`${c.name}: ${c.stock}`} className="h-3.5 w-3.5 rounded-full border border-stone-300" style={{ background: c.hex }} />
                          ))}
                        </span>
                      )}
                    </span>
                  </div>
                </td>
                <td className="px-3 py-4">
                  <b className="block text-[#0f1f3d]">{r.collection}</b>
                  <span className="text-[10px] text-stone-500">{r.movement}</span>
                </td>
                <td className="px-3 py-4">
                  <span className="mb-1 block rounded bg-[#efe9dc] px-2 py-1 text-[10px] text-stone-700">
                    {r.location || 'Chưa gán vị trí'} · {WAREHOUSE_NAME}
                  </span>
                </td>
                <td className="whitespace-nowrap px-3 py-4">
                  <b className="block text-[#0f1f3d]">{formatVND(r.cost)}</b>
                  <span className="text-[10px] text-stone-400">{formatVND(r.price)}</span>
                </td>
                <td className="px-3 py-4">
                  <b className="font-display text-xl text-[#0f1f3d]">{r.available}</b>{' '}
                  <span className="text-[10px] text-stone-500">chiếc khả dụng</span>
                  <span className="block text-[10px] text-stone-400">Tổng {r.total} · giữ chỗ {r.reserved} · tối thiểu {r.min}</span>
                </td>
                <td className="px-3 py-4">
                  <LevelBadge level={lv} />
                </td>
                <td className="px-3 py-4">
                  <div className="flex gap-1.5 text-[10px] font-semibold uppercase tracking-wider">
                    <button onClick={() => onIn(r)} className="rounded bg-[#0f1f3d] px-2.5 py-2 text-white">
                      Nhập
                    </button>
                    <button onClick={() => onOut(r)} className="rounded border border-stone-300 px-2.5 py-2 hover:bg-stone-50">
                      Xuất
                    </button>
                    <button onClick={() => onSettings(r)} aria-label={`Cấu hình kho ${r.name}`} title="Ngưỡng cảnh báo, giá vốn, vị trí kệ" className="rounded border border-stone-300 px-2.5 py-2 hover:bg-stone-50">
                      ⚙
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
          {rows.length === 0 && (
            <tr>
              <td colSpan={7} className="px-3 py-14 text-center text-stone-400">
                Không có sản phẩm phù hợp.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}