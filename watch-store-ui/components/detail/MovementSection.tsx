import type { Product } from '@/types/watch';
import { mainImage } from '@/lib/format';
import { movementTypeLabel } from '@/lib/products';

const steps = [
  { t: 'Lắp ráp thủ công', d: 'Từng chi tiết được lắp và tra dầu dưới kính lúp.' },
  { t: 'Hiệu chỉnh 6 vị trí', d: 'Kiểm tra độ chính xác ở nhiều tư thế trong 15 ngày.' },
  { t: 'Hoàn thiện & kiểm định', d: 'Côtes de Genève, vát cạnh tay và đóng dấu xác thực.' },
];

export default function MovementSection({ p }: { p: Product }) {
  const m = p.movement;
  if (!m) return null;
  const stats = [
    m.frequency && { v: m.frequency.toLocaleString('vi-VN'), l: 'vph' },
    m.jewel_count && { v: String(m.jewel_count), l: 'Jewels' },
    m.power_reserve && { v: `${m.power_reserve}h`, l: 'Trữ cót' },
  ].filter(Boolean) as { v: string; l: string }[];

  return (
    <section className="bg-[#f3eee3] py-16">
      <div className="mx-auto max-w-6xl px-6">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#9a7b3c]">
              {movementTypeLabel[m.type]} · {m.manufacturer ?? p.brand?.name}
            </p>
            <h2 className="mt-2 font-display text-3xl text-[#0f1f3d]">Bộ Máy {m.name}</h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-stone-600">{p.description}</p>
          </div>
          <div className="flex gap-6 rounded-lg bg-white px-5 py-3 text-center shadow-sm">
            {stats.map((s) => (
              <div key={s.l}><p className="text-lg font-semibold text-[#0f1f3d]">{s.v}</p><p className="text-[10px] text-stone-500">{s.l}</p></div>
            ))}
          </div>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-[1.4fr_1fr]">
          <div className="aspect-[4/3] overflow-hidden rounded-xl bg-stone-300">
            <img src={mainImage(p)} alt={`Bộ máy ${m.name}`} className="h-full w-full object-cover" />
          </div>
          <div className="rounded-xl bg-white p-6">
            <h3 className="font-display text-xl text-[#0f1f3d]">Quy Chuẩn Chế Tác Thủ Công</h3>
            <ol className="mt-4 space-y-4 text-xs">
              {steps.map((s, i) => (
                <li key={s.t} className="flex gap-3">
                  <span className="font-display text-lg text-[#9a7b3c]">0{i + 1}</span>
                  <span><b className="block text-[#0f1f3d]">{s.t}</b><span className="text-stone-500">{s.d}</span></span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}