import Link from 'next/link';
import { ArrowRight, Watch } from 'lucide-react';
import type { CategoryHomeResponse } from '@/features/home/types/home.type';

export default function CategorySection({
  categories,
}: {
  categories: CategoryHomeResponse[];
}) {
  if (categories.length === 0) return null;

  return (
    <section aria-labelledby="home-category-title" className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
      <header className="mb-3 flex flex-wrap items-center justify-between gap-3 sm:mb-4">
        <div>
          <div aria-hidden="true" className="mb-2 h-px w-8 bg-[#b89353]" />
          <h2 id="home-category-title" className="font-display text-2xl leading-tight text-[#0f1f3d] sm:text-3xl">
            Danh mục sản phẩm
          </h2>
        </div>
        <Link href="/products" className="group inline-flex min-h-9 items-center gap-2 rounded-full border border-[#d9c7a4] px-3 text-xs font-semibold text-[#775921] transition-colors hover:bg-[#f4ead7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9a7b3c]">
          Xem tất cả <ArrowRight size={15} aria-hidden="true" className="motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5" />
        </Link>
      </header>

      <ul className="grid auto-rows-fr grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((category) => {
          return (
            <li key={category.id} className="min-w-0">
              <Link
                href={`/products?category=${category.slug}`}
                className="group relative isolate flex h-full min-h-20 min-w-0 items-center gap-2.5 overflow-hidden rounded-xl border p-3 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9a7b3c] motion-safe:transition-[transform,background-color,border-color] motion-safe:hover:-translate-y-0.5 border-[#e6dac4] bg-[#faf4e9] text-[#0f1f3d] hover:border-[#c6a66b] hover:bg-[#f4ead7]"
              >
                <span aria-hidden="true" className="pointer-events-none absolute -top-14 -right-12 -z-10 size-48 rounded-full border border-[#b89353]/20 shadow-[0_0_0_16px_#b893530c]" />
                <span className="grid size-8 shrink-0 place-items-center rounded-lg border border-[#e6dac4] bg-white/80 text-[#876426]">
                  <Watch size={16} strokeWidth={1.5} aria-hidden="true" />
                </span>
                <div className="flex min-w-0 flex-1 items-center justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="break-words font-display text-lg leading-tight">
                      {category.name}
                    </h3>
                    {category.description && (
                      <p className="mt-1 truncate text-[11px] text-stone-600">
                        {category.description}
                      </p>
                    )}
                  </div>
                  <span className="grid size-7 shrink-0 place-items-center rounded-full border border-stone-200 bg-white text-[#775921]">
                    <ArrowRight size={14} aria-hidden="true" className="motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5" />
                  </span>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
