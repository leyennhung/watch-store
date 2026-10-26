'use client';

import Link from 'next/link';
import type { ProductHomeResponse } from '@/features/home/types/home.type';
import { formatVND } from '@/lib/format';
import WishlistButton from '@/components/WishlistButton';

export default function ProductHomeCard({ p }: { p: ProductHomeResponse }) {
  const isSoldOut = p.status === 'OUT_OF_STOCK';

  // Tính phần trăm giảm giá trực tiếp từ DTO Backend
  const hasDiscount = Boolean(p.minSalePrice && p.minSalePrice < p.minOriginalPrice);
  const discountPercent = hasDiscount
    ? Math.round(((p.minOriginalPrice - p.minSalePrice!) / p.minOriginalPrice) * 100)
    : 0;

  return (
    <article className="flex flex-col rounded-lg border border-stone-200 bg-white p-3 shadow-sm">
      {/* 1. Ảnh và Badge */}
      <div className="relative aspect-[4/5] overflow-hidden rounded bg-stone-100">
        <span className="absolute left-2 top-2 z-10 rounded bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-800">
          {isSoldOut
            ? 'Hết hàng'
            : discountPercent > 0
            ? `Giảm ${discountPercent}%`
            : p.brandName || 'Sản phẩm'}
        </span>

        <WishlistButton
          id={String(p.id)}
          className="absolute right-2 top-2 z-10 flex h-7 w-7 items-center justify-center rounded-full bg-white/90 text-base shadow-sm"
        />

        <Link href={`/products/${p.slug}`} aria-label={p.name}>
          <img
            src={p.mainImageUrl || '/images/placeholder.jpg'}
            alt={p.name}
            className="h-full w-full object-cover"
            loading="lazy"
          />
        </Link>
      </div>

      {/* 2. Thông tin mã REF & Tên */}
      <p className="mt-3 text-[11px] text-stone-500">REF: {p.slug.toUpperCase()}</p>
      <h3 className="font-display text-lg leading-snug text-[#0f1f3d]">{p.name}</h3>
      <p className="mt-1 text-xs text-stone-500">Automatic · Thép 316L</p>

      {/* 3. Giá & Hành động */}
      <div className="mt-auto pt-3">
        <p className="text-[11px] text-stone-500">Giá niêm yết</p>
        {p.minSalePrice ? (
          <p>
            <span className="text-lg font-semibold text-[#0f1f3d]">
              {formatVND(p.minSalePrice)}
            </span>{' '}
            <s className="text-xs text-stone-400">{formatVND(p.minOriginalPrice)}</s>
          </p>
        ) : (
          <p className="text-lg font-semibold text-[#0f1f3d]">
            {formatVND(p.minOriginalPrice)}
          </p>
        )}
        <p className="text-[11px] text-stone-500">Bảo hành 2 năm</p>

        <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
          <Link
            href={`/products/${p.slug}`}
            className="rounded border border-stone-300 py-2 text-center hover:bg-stone-50"
          >
            Chi tiết
          </Link>
          {isSoldOut ? (
            <a
              href="tel:+41228199000"
              className="rounded bg-[#0f1f3d] py-2 text-center text-white"
            >
              Liên hệ
            </a>
          ) : (
            <button
              onClick={() => console.log('Thêm vào giỏ:', p.id)}
              className="rounded bg-[#0f1f3d] py-2 text-white hover:bg-[#16305c]"
            >
              Thêm vào giỏ
            </button>
          )}
        </div>
      </div>
    </article>
  );
}