'use client';
/**
 * File : components/admin/inventory/StockSettingsDialog.tsx
 * Dùng tại: /admin/inventory — nút ⚙ ở từng dòng tồn kho
 * Mô tả: Cấu hình kho cho một sản phẩm: ngưỡng cảnh báo sắp hết, giá vốn, vị trí kệ trong kho.
 *        (Số lượng tồn chỉ thay đổi bằng phiếu nhập / xuất.)
 *
 * Thành phần:
 *  - StockSettingsDialog({ row, onClose, onSaved }) : form + gửi PUT /api/admin/inventory/items/[productId].
 *  - submit(e) : kiểm tra bằng validateSettings() (dùng chung với server) rồi gọi invSettings().
 */
import { useEffect, useState, type FormEvent } from 'react';
import { validateSettings, type StockRow } from '@/lib/admin-inventory';
import { invSettings } from '@/lib/admin-inventory-api';

const inp = 'w-full rounded bg-[#f6f2e9] px-3 py-2.5 text-sm outline-none focus:ring-1 focus:ring-[#9a7b3c] aria-[invalid=true]:ring-1 aria-[invalid=true]:ring-red-500';
const lab = 'mb-1.5 block text-[10px] font-semibold uppercase tracking-wider text-stone-600';

export default function StockSettingsDialog({ row, onClose, onSaved }: { row: StockRow; onClose: () => void; onSaved: (msg: string) => void }) {
  const [min, setMin] = useState(row.min);
  const [cost, setCost] = useState(row.cost);
  const [location, setLocation] = useState(row.location);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [banner, setBanner] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const h = (e: KeyboardEvent) => { if (e.key === 'Escape' && !busy) onClose(); };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [busy, onClose]);

  async function submit(e: FormEvent) {
    e.preventDefault();
    const s = { min_stock: min, cost_price: cost, location };
    const errs = validateSettings(s);
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setBusy(true);
    const r = await invSettings(row.id, s);
    setBusy(false);
    if (!r.ok) return setBanner(r.message);
    onSaved(`Đã lưu cấu hình kho của “${row.name}”.`);
  }

  return (
    <div role="dialog" aria-modal="true" aria-labelledby="ss-title" className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
      <form onSubmit={submit} noValidate className="my-8 w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">
        <h2 id="ss-title" className="font-display text-xl text-[#0f1f3d]">Cấu hình kho: {row.name}</h2>
        {banner && <p role="alert" className="mt-3 rounded bg-red-50 px-3 py-2 text-xs text-red-700">{banner}</p>}
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="ss-min" className={lab}>Ngưỡng cảnh báo sắp hết</label>
            <input id="ss-min" type="number" min={0} value={min} aria-invalid={!!errors.min_stock} onChange={(e) => setMin(Math.floor(Number(e.target.value) || 0))} className={inp} />
            {errors.min_stock && <p role="alert" className="mt-1 text-[11px] text-red-600">{errors.min_stock}</p>}
          </div>
          <div>
            <label htmlFor="ss-cost" className={lab}>Giá vốn (VND)</label>
            <input id="ss-cost" type="number" min={0} step={1000} value={cost} aria-invalid={!!errors.cost_price} onChange={(e) => setCost(Number(e.target.value))} className={inp} />
            {errors.cost_price && <p role="alert" className="mt-1 text-[11px] text-red-600">{errors.cost_price}</p>}
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="ss-loc" className={lab}>Vị trí kệ trong kho</label>
            <input id="ss-loc" value={location} aria-invalid={!!errors.location} placeholder="vd: Kệ A1-04 hoặc Tủ an toàn K01" onChange={(e) => setLocation(e.target.value)} className={inp} />
            {errors.location && <p role="alert" className="mt-1 text-[11px] text-red-600">{errors.location}</p>}
          </div>
        </div>
        <div className="mt-6 flex justify-end gap-2 text-[11px] font-semibold uppercase tracking-wider">
          <button type="button" onClick={onClose} disabled={busy} className="rounded border border-stone-300 px-4 py-2.5">Hủy</button>
          <button disabled={busy} className="rounded bg-[#0f1f3d] px-5 py-2.5 text-white disabled:opacity-60">{busy ? 'Đang lưu…' : 'Lưu cấu hình'}</button>
        </div>
      </form>
    </div>
  );
}