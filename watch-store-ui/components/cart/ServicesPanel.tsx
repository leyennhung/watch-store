'use client';
import { SERVICES } from '@/lib/catalog';
import { useStore } from '../StoreProvider';

export default function ServicesPanel() {
  const { services, toggleService, engraving, setEngraving } = useStore();
  return (
    <section className="rounded-xl border border-stone-200 bg-white p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h2 className="font-display text-xl text-[#0f1f3d]">Dịch Vụ &amp; Đặc Quyền Đóng Gói</h2>
          <p className="text-[11px] text-stone-500">Tùy chọn hoàn thiện dành riêng cho chiếc đồng hồ của bạn.</p>
        </div>
        <span className="text-[10px] font-semibold uppercase tracking-wider text-[#9a7b3c]">Atelier Horloge</span>
      </div>

      <ul className="mt-4 space-y-3">
        {SERVICES.map((sv) => {
          const on = sv.locked || services.includes(sv.id);
          return (
            <li key={sv.id} className={`rounded-lg border p-4 ${on ? 'border-[#9a7b3c]/50 bg-[#9a7b3c]/5' : 'border-stone-200'}`}>
              <label className="flex cursor-pointer items-start gap-3">
                <input type="checkbox" checked={on} disabled={sv.locked} onChange={() => toggleService(sv.id)} className="mt-1 h-4 w-4 accent-[#0f1f3d]" />
                <span className="flex-1">
                  <span className="block text-xs font-semibold text-[#0f1f3d]">{sv.title}</span>
                  <span className="text-[11px] text-stone-500">{sv.desc}</span>
                </span>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-[#9a7b3c]">{sv.badge}</span>
              </label>
              {sv.id === 'engraving' && on && (
                <div className="ml-7 mt-3">
                  <input value={engraving} onChange={(e) => setEngraving(e.target.value.toUpperCase())} maxLength={16}
                    placeholder='VD: A.S · 1888' aria-label="Nội dung khắc"
                    className="w-full max-w-xs rounded border border-stone-300 px-3 py-2 text-xs outline-none focus:border-[#9a7b3c]" />
                  <span className="ml-2 text-[10px] text-stone-400">{engraving.length}/16</span>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}