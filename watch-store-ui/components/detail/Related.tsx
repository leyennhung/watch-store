import Link from 'next/link';
import type { Product } from '@/types/watch';
import { formatVND, mainImage } from '@/lib/format';

export default function Related({ items }: { items: Product[] }) {
  return (
    <section className="mx-auto max-w-6xl px-6 py-16">
      <div className="flex items-end justify-between">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#9a7b3c]">Gợi ý dành cho bạn</p>
          <h2 className="mt-2 font-display text-3xl text-[#0f1f3d]">Các Kiệt Tác Cùng Triết Lý</h2>
        </div>
        <Link href="/#collection" className="text-xs text-[#9a7b3c] hover:underline">Xem toàn bộ bộ sưu tập →</Link>
      </div>
      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {items.map((p) => (
          <Link key={p.id} href={`/products/${p.slug}`} className="group rounded-lg border border-stone-200 bg-white p-3 shadow-sm">
            <div className="aspect-[4/3] overflow-hidden rounded bg-stone-100">
              <img src={mainImage(p)} alt={p.name} loading="lazy" className="h-full w-full object-cover transition group-hover:scale-105" />
            </div>
            <p className="mt-3 text-[10px] uppercase tracking-wider text-stone-500">{p.collection?.name}</p>
            <h3 className="font-display text-lg text-[#0f1f3d]">{p.name}</h3>
            <p className="mt-1 text-sm font-semibold text-[#0f1f3d]">{formatVND(p.sale_price ?? p.original_price)}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}