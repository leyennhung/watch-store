'use client';
import type { ReactNode } from 'react';
import type { Product } from '@/types/watch';
import { formatVND } from '@/lib/format';
import {
  FEATURES, MATERIALS, STOCKS, STRAPS, featuresOf, materialOf, sizeOf, toggle, type Filters,
} from '@/lib/search';

type B = { min: number; max: number; sizes: number[] };
type Props = { products: Product[]; f: Filters; b: B; update: (p: Partial<Filters>) => void; reset: () => void };

const Group = ({ title, children }: { title: string; children: ReactNode }) => (
  <div className="border-t border-stone-200 py-5 first:border-t-0 first:pt-0">
    <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#9a7b3c]">{title}</p>
    {children}
  </div>
);

const Check = ({ label, count, on, onChange }: { label: string; count?: number; on: boolean; onChange: () => void }) => (
  <label className="flex cursor-pointer items-center gap-2 py-1 text-xs text-stone-700">
    <input type="checkbox" checked={on} onChange={onChange} className="h-3.5 w-3.5 accent-[#9a7b3c]" />
    <span className="flex-1">{label}</span>
    {count !== undefined && <span className="text-[10px] text-stone-400">({String(count).padStart(2, '0')})</span>}
  </label>
);

export default function FilterSidebar({ products, f, b, update, reset }: Props) {
  return (
    <aside className="rounded-xl border border-stone-200 bg-white p-5 lg:sticky lg:top-24 lg:self-start">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-display text-lg text-[#0f1f3d]">Bộ Lọc Sản Phẩm</h2>
        <button onClick={reset} className="text-[10px] font-semibold uppercase tracking-wider text-[#9a7b3c] hover:underline">Xóa bộ lọc</button>
      </div>

      <Group title="Tính năng đồng hồ">
        {FEATURES.map((x) => (
          <Check key={x.id} label={x.label} count={products.filter((p) => featuresOf(p).includes(x.id)).length}
            on={f.features.includes(x.id)} onChange={() => update({ features: toggle(f.features, x.id) })} />
        ))}
      </Group>

      <Group title="Chất liệu vỏ">
        <div className="grid grid-cols-2 gap-2">
          {MATERIALS.map((m) => {
            const on = f.materials.includes(m.id);
            return (
              <button key={m.id} onClick={() => update({ materials: toggle(f.materials, m.id) })}
                className={`rounded border px-2 py-2 text-left text-[11px] leading-tight ${on ? 'border-[#9a7b3c] bg-[#9a7b3c]/10 font-semibold' : 'border-stone-200 hover:border-stone-400'}`}>
                {m.label}
                <span className="block text-[10px] font-normal text-stone-400">{products.filter((p) => materialOf(p) === m.id).length} mẫu</span>
              </button>
            );
          })}
        </div>
      </Group>

      <Group title="Đường kính mặt số">
        <div className="flex flex-wrap gap-2">
          {b.sizes.map((s) => {
            const on = f.sizes.includes(s);
            return (
              <button key={s} onClick={() => update({ sizes: toggle(f.sizes, s) })}
                className={`rounded border px-3 py-1.5 text-xs ${on ? 'border-[#0f1f3d] bg-[#0f1f3d] text-white' : 'border-stone-200 hover:border-stone-400'}`}>
                {s}mm <span className="text-[10px] opacity-60">({products.filter((p) => sizeOf(p) === s).length})</span>
              </button>
            );
          })}
        </div>
      </Group>

      <Group title="Loại dây đeo">
        {STRAPS.map((s) => (
          <label key={s.id} className="flex cursor-pointer items-center gap-2 py-1 text-xs text-stone-700">
            <input type="radio" name="strap" checked={f.strap === s.id} onChange={() => update({ strap: s.id })} className="accent-[#9a7b3c]" />
            {s.label}
          </label>
        ))}
      </Group>

      <Group title="Khoảng giá">
        <p className="mb-2 text-[11px] font-semibold text-[#0f1f3d]">{formatVND(f.min)} – {formatVND(f.max)}</p>
        <label className="text-[10px] text-stone-500">Từ</label>
        <input type="range" min={b.min} max={b.max} step={10_000_000} value={f.min}
          onChange={(e) => update({ min: Math.min(Number(e.target.value), f.max) })} className="w-full accent-[#9a7b3c]" />
        <label className="text-[10px] text-stone-500">Đến</label>
        <input type="range" min={b.min} max={b.max} step={10_000_000} value={f.max}
          onChange={(e) => update({ max: Math.max(Number(e.target.value), f.min) })} className="w-full accent-[#9a7b3c]" />
      </Group>

      <Group title="Tình trạng hàng">
        {STOCKS.map((s) => (
          <Check key={s.id} label={s.label} on={f.stock.includes(s.id)} onChange={() => update({ stock: toggle(f.stock, s.id) })} />
        ))}
      </Group>
    </aside>
  );
}