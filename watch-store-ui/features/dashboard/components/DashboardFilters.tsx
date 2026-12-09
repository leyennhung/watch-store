import { useState, type FormEvent } from 'react';
import type { DashboardDateRange } from '../types/dashboard.type';
import { dashboardDate, dashboardRange, datePresets, type DatePreset } from '../utils/dashboard-display';

const field = 'block w-full min-w-0 rounded-full border border-stone-300 bg-white px-4 py-2 text-sm text-[#0f1f3d] focus-visible:outline-[#8a6a2d]';

export default function DashboardFilters({ applied, onApply, busy }: {
  applied: DashboardDateRange;
  onApply: (range: DashboardDateRange) => void;
  busy: boolean;
}) {
  const [draft, setDraft] = useState(applied);
  const [preset, setPreset] = useState<DatePreset | null>('week');
  const [error, setError] = useState('');
  const today = dashboardRange('today').to;

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const days = (Date.parse(draft.to) - Date.parse(draft.from)) / 86400000 + 1;
    if (!(days >= 1 && days <= 366) || draft.to > today) {
      setError('Chọn khoảng từ 1 đến 366 ngày, kết thúc muộn nhất hôm nay.');
      return;
    }
    setError('');
    onApply(draft);
  }

  return (
    <form onSubmit={submit} className="space-y-3 rounded-xl border border-stone-200 bg-white p-3 sm:p-4"
      aria-label="Lọc hai biểu đồ đơn hàng">
      <div className="flex flex-wrap gap-2">
        {datePresets.map(([key, label]) => (
          <button type="button" key={key} aria-pressed={preset === key}
            className={'rounded-full border px-3 py-1.5 text-xs font-semibold ' +
              (preset === key ? 'border-[#0f1f3d] bg-[#0f1f3d] text-white' : 'border-stone-300 text-stone-600 hover:bg-[#f7f5f0]')}
            onClick={() => { setPreset(key); setDraft(dashboardRange(key)); setError(''); }}>{label}</button>
        ))}
      </div>
      <div className="grid items-end gap-2 sm:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]">
        {([['from', 'Từ ngày'], ['to', 'Đến ngày']] as const).map(([key, label]) => (
          <label key={key} className="min-w-0 space-y-1 text-xs font-semibold text-stone-600">
            {label}
            <input type="date" required max={today} value={draft[key]} className={field}
              onChange={event => { setPreset(null); setDraft({ ...draft, [key]: event.target.value }); }} />
          </label>
        ))}
        <button type="submit" disabled={busy}
          className="justify-self-start rounded-full bg-[#0f1f3d] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#16305c] disabled:opacity-60">
          {busy ? 'Đang tải…' : 'Áp dụng'}
        </button>
      </div>
      <p className="text-xs text-stone-600">Phạm vi thống kê: {dashboardDate(applied.from)} – {dashboardDate(applied.to)}</p>
      {error && <p role="alert" className="text-xs text-red-700">{error}</p>}
    </form>
  );
}
