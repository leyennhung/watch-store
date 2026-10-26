import type { Product } from '@/types/watch';
import { formatVND, mainImage } from '@/lib/format';

const trust = [
  { t: 'Chất liệu cao cấp', d: 'Thép 316L · Vàng 18K' },
  { t: 'Độ chính xác cao', d: 'Đạt chứng nhận COSC' },
  { t: 'Bảo hành dài hạn', d: 'Bảo hành 2 năm' },
];

export default function Hero({ hero, cheapest }: { hero: Product; cheapest: Product }) {
  return (
    <section className="bg-gradient-to-b from-[#fbf8f2] to-[#f3eee3]">
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-6 py-16 md:grid-cols-2">
        <div>
          <span className="inline-block rounded-full border border-[#9a7b3c]/40 bg-white/60 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#9a7b3c]">
            Sản phẩm
          </span>
          <h1 className="mt-5 font-display text-5xl leading-tight text-[#0f1f3d] md:text-6xl">
            Đồng hồ cao cấp, <em className="text-[#9a7b3c]">Theo phong cách</em> Cho Riêng Bạn.
          </h1>
          <p className="mt-5 max-w-md text-sm leading-relaxed text-stone-600">
            Kết hợp thiết kế cổ điển của Thụy Sĩ với phong cách hiện đại.
            Bạn có thể lựa chọn mẫu đồng hồ phù hợp với sở thích của mình.
          </p>
          <div className="mt-7 flex flex-wrap gap-3 text-xs">
            <a href="#collection" className="rounded bg-[#9a7b3c] px-5 py-3 font-medium text-white">Khám phá sản phẩm</a>
            {/* <a href="#atelier" className="rounded border border-stone-300 px-5 py-3 font-medium">Khám phá Calibre H-101</a> */}
          </div>
          <p className="mt-6 text-xs text-stone-500">Chỉ từ {formatVND(cheapest.original_price)}</p>
        </div>

        <div className="relative">
          <span className="absolute -top-3 left-4 z-10 rounded bg-white px-3 py-1 text-[10px] font-medium shadow">
            {hero.movement?.name} · {hero.movement?.jewel_count} chân kính
          </span>
          <div className="aspect-[4/3] overflow-hidden rounded-xl bg-stone-200 shadow-xl">
            <img src={mainImage(hero)} alt={hero.name} className="h-full w-full object-cover" />
          </div>
          <span className="absolute -bottom-3 right-4 rounded bg-[#0f1f3d] px-3 py-1 text-[10px] text-white shadow">
            {hero.specification?.case_diameter_mm}mm · {hero.specification?.crystal}
          </span>
        </div>
      </div>

      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-4 border-t border-stone-200 px-6 py-6 sm:grid-cols-3">
        {trust.map((x) => (
          <div
            key={x.t}
            className="rounded-xl bg-white p-5 shadow-sm"
          >
            <p className="font-semibold uppercase tracking-wider text-[#0f1f3d]">
              {x.t}
            </p>
            <p className="mt-1 text-stone-500">{x.d}</p>
          </div>
        ))}
      </div>
    </section>
  );
}