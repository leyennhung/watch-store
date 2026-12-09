
'use client';

import Link from 'next/link';
import type { BrandHomeResponse } from '@/features/home/types/home.type';

export default function BrandSection({
  brands,
}: {
  brands: BrandHomeResponse[];
}) {
  if (brands.length === 0) return null;

  return (
    <section className="mx-auto max-w-6xl px-6 py-16">
      {/* Section heading */}
      <div className="text-center">
        <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#9a7b3c]">
          Đối tác
        </p>

        <h2 className="mt-3 font-display text-3xl text-[#0f1f3d] md:text-4xl">
          Thương Hiệu Hàng Đầu
        </h2>

        <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-stone-500">
          Khám phá những thương hiệu đồng hồ nổi tiếng với thiết kế
          tinh tế và chất lượng vượt thời gian.
        </p>
      </div>

      {/* Brand cards */}
      <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {brands.map((brand) => (
          <Link
            key={brand.id}
            href={`/products?brand=${brand.slug}`}
            className="group flex min-h-[190px] flex-col items-center justify-center
              rounded-xl border border-stone-200 bg-white p-6
              shadow-sm transition-all duration-300
              hover:-translate-y-1 hover:border-[#9a7b3c]/50
              hover:shadow-lg"
          >
            {/* Brand logo */}
            <div className="flex h-24 w-full items-center justify-center">
              {brand.logo ? (
                <img
                  src={brand.logo}
                  alt={`${brand.name} logo`}
                  className="max-h-20 max-w-[85%] object-contain
                    transition-transform duration-300
                    group-hover:scale-110"
                />
              ) : (
                <span className="font-display text-2xl font-semibold text-[#0f1f3d]">
                  {brand.name}
                </span>
              )}
            </div>

            {/* Brand name */}
            <h3 className="mt-4 text-center text-sm font-semibold
              uppercase tracking-[0.12em] text-[#0f1f3d]
              transition-colors group-hover:text-[#9a7b3c]">
              {brand.name}
            </h3>

            {/* View brand */}
            <span className="mt-2 text-[10px] uppercase tracking-widest
              text-stone-400 transition-colors
              group-hover:text-[#9a7b3c]">
              Khám phá
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
