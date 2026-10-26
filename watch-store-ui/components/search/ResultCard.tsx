'use client';
import Link from 'next/link';
import { useState } from 'react';
import type { Product } from '@/types/watch';
import { availableQty, discountPercent, formatVND, mainImage } from '@/lib/format';
import { unitLabel } from '@/lib/products';

type Props = { p: Product; selected: boolean; compareFull: boolean; onCompare: () => void };

export default function ResultCard({ p, selected, compareFull, onCompare }: Props) {
  const [liked, setLiked] = useState(false);
  const s = p.specification;
  const avail = availableQty(p);
  const sold = p.status === 'OUT_OF_STOCK' || avail <= 0;
  const off = discountPercent(p);

  const badge = sold ? { t: 'Hết hàng', c: 'bg-stone-700 text-white' }
    : avail <= 3 ? { t: `Còn ${String(avail).padStart(2, '0')} chiếc`, c: 'bg-[#0f1f3d] text-white' }
    : off ? { t: `Giảm ${off}%`, c: 'bg-amber-100 text-amber-800' }
    : { t: 'Có sẵn tại cửa hàng', c: 'bg-stone-100 text-stone-600' };

  const chips = [
    ['Vỏ', s?.case_diameter_mm ? `${Number(s.case_diameter_mm)}mm` : '—'],
    ['Máy', p.movement?.type === 'MANUAL' ? 'Lên cót tay' : p.movement?.type === 'AUTOMATIC' ? 'Tự động' : p.movement?.type ?? '—'],
    ['Chống nước', s?.water_resistance ? `${Number(s.water_resistance)}${unitLabel[s.water_resistance_unit ?? 'METER']}` : '—'],
    ['Trữ cót', p.movement?.power_reserve ? `${p.movement.power_reserve} Giờ` : '—'],
  ];

  return (
    <article className="flex flex-col rounded-xl border border-stone-200 bg-white p-3 shadow-sm">
      <div className="relative aspect-[4/3] overflow-hidden rounded bg-stone-100">
        <span className={`absolute left-2 top-2 z-10 rounded px-2 py-0.5 text-[10px] font-semibold uppercase ${badge.c}`}>{badge.t}</span>
        <button onClick={() => setLiked(!liked)} aria-label="Yêu thích" aria-pressed={liked}
          className={`absolute right-2 top-2 z-10 text-lg leading-none ${liked ? 'text-[#9a7b3c]' : 'text-stone-400'}`}>{liked ? '♥' : '♡'}</button>
        {mainImage(p) && <img src={mainImage(p)} alt={p.name} loading="lazy" className="h-full w-full object-cover" />}
      </div>

      <div className="mt-3 flex items-start justify-between gap-2 text-[10px]">
        <span className="font-semibold uppercase tracking-wider text-[#9a7b3c]">{p.brand?.name} {p.collection?.name}</span>
        <span className="text-stone-500">REF: {p.sku}</span>
      </div>
      <h3 className="mt-1 font-display text-lg leading-snug text-[#0f1f3d]">{p.name}</h3>
      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-stone-500">{p.description}</p>

      <div className="mt-3 grid grid-cols-4 gap-1 rounded bg-stone-100 p-2 text-center">
        {chips.map(([k, v]) => (
          <div key={k}><p className="text-[9px] text-stone-400">{k}</p><p className="text-[10px] font-semibold text-stone-700">{v}</p></div>
        ))}
      </div>

      <div className="mt-auto pt-3">
        <p className="text-[10px] uppercase tracking-wider text-stone-500">{sold ? 'Giá tham khảo' : 'Giá bán'}</p>
        <p className="text-xl font-semibold text-[#0f1f3d]">
          {formatVND(p.sale_price ?? p.original_price)}
          {p.sale_price && <s className="ml-2 text-xs font-normal text-stone-400">{formatVND(p.original_price)}</s>}
        </p>
        <div className="mt-3 flex gap-2 text-xs">
          <button onClick={onCompare} disabled={!selected && compareFull} aria-pressed={selected} title="So sánh"
            className={`rounded border px-3 py-2 disabled:opacity-40 ${selected ? 'border-[#9a7b3c] bg-[#9a7b3c] text-white' : 'border-stone-300 hover:bg-stone-50'}`}>⇄</button>
          <Link href={`/products/${p.slug}`} className="flex-1 rounded bg-[#0f1f3d] py-2 text-center font-medium uppercase tracking-wider text-white">Xem chi tiết</Link>
        </div>
      </div>
    </article>
  );
}