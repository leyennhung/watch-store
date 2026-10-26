'use client';
import { useState } from 'react';
import type { Product } from '@/types/watch';
import { formatVND, mainImage } from '@/lib/format';

const cases = [
  { id: 'steel', name: 'Thép không gỉ', note: 'Không tính thêm', add: 0, color: '#c9ccd1' },
  { id: 'rose', name: 'Vàng hồng', note: '+ 180.000.000 ₫', add: 180_000_000, color: '#d9a98a' },
  { id: 'plat', name: 'Bạch kim', note: '+ 420.000.000 ₫', add: 420_000_000, color: '#e7e9ee' },
];

const dials = [
  { id: 'guilloche', name: 'Mặt số hoa văn', add: 0 },
  { id: 'sunburst', name: 'Mặt số xanh navy', add: 25_000_000 },
  { id: 'opaline', name: 'Mặt số bạc', add: 40_000_000 },
];

const straps = [
  { id: 'navy', name: 'Xanh navy', color: '#0f1f3d' },
  { id: 'black', name: 'Đen', color: '#1c1917' },
  { id: 'brown', name: 'Nâu', color: '#7a4b2a' },
];

const pick = (on: boolean) =>
  `rounded-lg border p-3 text-left text-xs transition ${on ? 'border-[#9a7b3c] bg-[#9a7b3c]/10 ring-1 ring-[#9a7b3c]' : 'border-stone-200 bg-white hover:border-stone-400'}`;

export default function Configurator({ product }: { product: Product }) {
  const [c, setC] = useState(cases[0]);
  const [d, setD] = useState(dials[0]);
  const [s, setS] = useState(straps[0]);
  const [engrave, setEngrave] = useState('');
  const total = Number(product.original_price) + c.add + d.add;

  return (
    <section id="atelier" className="bg-[#f3eee3] py-16">
      <div className="mx-auto max-w-6xl px-6">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#9a7b3c]">Sản phẩm mới</p>
            <h2 className="mt-2 font-display text-3xl text-[#0f1f3d]">Tuỳ chọn đồng hồ</h2>
            <p className="mt-2 max-w-md text-sm text-stone-600">
              Chọn màu vỏ, mặt số và dây đeo theo sở thích để tìm được chiếc đồng hồ phù hợp với bạn.
            </p>
          </div>
          <div className="flex gap-6 rounded-lg bg-white px-5 py-3 text-xs shadow-sm">
            <div><p className="text-stone-500">Giá dự kiến</p><p className="text-lg font-semibold text-[#0f1f3d]">{formatVND(total)}</p></div>
            {/* <div><p className="text-stone-500">Thời gian chế tác</p><p className="text-lg font-semibold text-[#0f1f3d]">4–8 tuần</p></div> */}
            <div>
              <p className="text-stone-500">Thời gian giao hàng</p>
              <p className="text-lg font-semibold text-[#0f1f3d]">
                1–2 tuần
              </p>
            </div>
          </div>
        </div>

        <div className="mt-8 grid overflow-hidden rounded-2xl border border-stone-200 bg-white md:grid-cols-2">
          {/* Preview */}
          <div className="relative flex flex-col items-center justify-center bg-stone-100 p-8">
            <span className="absolute left-4 top-4 rounded bg-white px-2 py-1 text-[10px]">Mã: {product.sku}</span>
            <span className="absolute right-4 top-4 rounded bg-white px-2 py-1 text-[10px]">{d.name}</span>
            <img src={mainImage(product)} alt={product.name} className="aspect-square w-3/4 rounded-xl object-cover shadow-lg" />
            <div className="mt-4 flex items-center gap-2 text-[10px] text-stone-500">
              <span className="h-3 w-3 rounded-full border" style={{ background: c.color }} />
              {c.name}
              <span className="h-3 w-3 rounded-full border" style={{ background: s.color }} />
              Dây {s.name.toLowerCase()}
            </div>
          </div>

          {/* Options */}
          <div className="space-y-6 p-6">
            <div>
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider">1. Vật liệu vỏ</p>
              <div className="grid grid-cols-3 gap-2">
                {cases.map((x) => (
                  <button key={x.id} onClick={() => setC(x)} className={pick(c.id === x.id)}>
                    <span className="mb-2 block h-6 w-6 rounded-full border" style={{ background: x.color }} />
                    <span className="block font-medium">{x.name}</span>
                    <span className="text-[10px] text-stone-500">{x.note}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider">2. Chất liệu mặt số</p>
              <div className="space-y-2">
                {dials.map((x) => (
                  <button key={x.id} onClick={() => setD(x)} className={`${pick(d.id === x.id)} flex w-full justify-between`}>
                    <span>{x.name}</span>
                    <span className="text-stone-500">{x.add ? `+ ${formatVND(x.add)}` : 'Tiêu chuẩn'}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider">3. Dây đeo</p>
              <div className="grid grid-cols-3 gap-2">
                {straps.map((x) => (
                  <button key={x.id} onClick={() => setS(x)} className={pick(s.id === x.id)}>
                    <span className="mb-2 block h-5 w-5 rounded-full" style={{ background: x.color }} />
                    {x.name}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider">4. Khắc chữ cá nhân (không bắt buộc)</p>
              <input
                value={engrave} maxLength={16} onChange={(e) => setEngrave(e.target.value.toUpperCase())}
                placeholder="VD: H · 1886" className="w-full rounded-lg border border-stone-300 px-3 py-2 text-xs outline-none focus:border-[#9a7b3c]"
              />
              <p className="mt-1 text-right text-[10px] text-stone-400">{engrave.length}/16</p>
            </div>

            {/* <button className="w-full rounded bg-[#0f1f3d] py-3 text-xs font-medium text-white hover:bg-[#16305c]">
              Đặt chế tác tại Atelier · {formatVND(total)}
            </button> */}
            <button className="w-full rounded bg-[#0f1f3d] py-3 text-xs font-medium text-white hover:bg-[#16305c]">
              Tiến hành đặt hàng · {formatVND(total)}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}