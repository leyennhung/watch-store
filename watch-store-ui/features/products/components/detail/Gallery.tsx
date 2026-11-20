'use client';
import { useState } from 'react';
import type { ProductImage } from '@/types/watch';

export default function Gallery({ images, name }: { images: ProductImage[]; name: string }) {
  const list = [...images].sort((a, b) => a.sort_order - b.sort_order);
  const [i, setI] = useState(0);
  const cur = list[i];

  return (
    <div>
      <div className="relative aspect-square overflow-hidden rounded-xl border border-stone-200 bg-stone-100">
        {cur && <img src={cur.url} alt={name} className="h-full w-full object-cover" />}
        <span className="absolute bottom-3 left-3 rounded bg-white/90 px-2 py-1 text-[10px] text-stone-600">
          Ảnh {i + 1}/{list.length}
        </span>
      </div>
      {list.length > 1 && (
        <div className="mt-3 grid grid-cols-4 gap-3">
          {list.map((img, idx) => (
            <button key={img.id} onClick={() => setI(idx)} aria-label={`Xem ảnh ${idx + 1}`}
              className={`aspect-square overflow-hidden rounded-lg border-2 ${idx === i ? 'border-[#9a7b3c]' : 'border-transparent'}`}>
              <img src={img.url} alt="" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}