"use client";

import Link from "next/link";
import WishlistButton from "@/components/ui/WishlistButton";
import { formatVND } from "@/lib/format";
import type { ProductHomeResponse } from '@/features/home/types/home.type';

interface ProductCardProps {
  product: ProductHomeResponse;
}

export default function ProductHomeCard({ product }: ProductCardProps) {
  const {
    id,
    name,
    slug,
    brandName,
    categoryName,
    mainImageUrl,
    minOriginalPrice,
    minSalePrice,
    status,
  } = product;

  // Kiểm tra trạng thái hết hàng.
  const isSoldOut = status === "OUT_OF_STOCK";

  // Chỉ xem là giảm giá khi giá sale hợp lệ và thấp hơn giá niêm yết.
  const hasDiscount =
    minOriginalPrice != null &&
    minOriginalPrice > 0 &&
    minSalePrice != null &&
    minSalePrice > 0 &&
    minSalePrice < minOriginalPrice;

  // Tính phần trăm giảm giá.
  const discountPercent = hasDiscount
    ? Math.round(((minOriginalPrice - minSalePrice!) / minOriginalPrice!) * 100)
    : 0;

  // Nếu không có giá sale thì sử dụng giá gốc.
  const displayPrice = hasDiscount ? minSalePrice : minOriginalPrice;

  const detailHref = `/products/${slug}`;

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-stone-200/80 bg-white transition-all duration-300 hover:-translate-y-1 hover:border-[#9a7b3c]/40 hover:shadow-[0_12px_32px_-12px_rgba(15,31,61,0.25)]">
      {/* Hình ảnh sản phẩm */}
        <div className="relative aspect-[5/4] overflow-hidden bg-white">
        {/* Badge trạng thái / giảm giá */}
        {isSoldOut ? (
            <span className="absolute left-3 top-3 z-10 rounded-full bg-stone-800/90 px-3 py-1 text-[10px] font-semibold uppercase tracking-wide text-white backdrop-blur">
            Hết hàng
            </span>
        ) : hasDiscount ? (
            <span className="absolute left-3 top-3 z-10 rounded-full bg-[#9a7b3c] px-3 py-1 text-[10px] font-semibold uppercase tracking-wide text-white shadow-sm">
            -{discountPercent}%
            </span>
        ) : null}

        {/* Nút yêu thích */}
        <WishlistButton
            id={String(id)}
            className="absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-base shadow-md transition-transform hover:scale-110"
        />

        {/* Hình ảnh liên kết đến trang chi tiết */}
        <Link
            href={detailHref}
            aria-label={`Xem chi tiết ${name}`}
            className="block h-full w-full"
        >
            <img
                src={mainImageUrl || "https://t4.ftcdn.net/jpg/05/97/47/95/360_F_597479556_7bbQ7t4Z8k3xbAloHFHVdZIizWK1PdOo.jpg"}
                alt={name}
                loading="lazy"
                className={`h-full w-full object-contain object-center transition-transform duration-500 group-hover:scale-[1.02] ${
                    isSoldOut ? "opacity-60 grayscale" : ""
                }`}
                />
        </Link>

        {/* Hiệu ứng xem chi tiết khi hover */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 hidden translate-y-full bg-gradient-to-t from-[#0f1f3d]/90 to-transparent pb-3 pt-8 text-center opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 md:block">
            <span className="text-xs font-medium tracking-wide text-white">
            Xem chi tiết →
            </span>
        </div>
        </div>

      {/* Thông tin sản phẩm */}
      <div className="flex flex-1 flex-col p-4">
        {/* Thương hiệu và danh mục */}
        <div className="flex items-center justify-between gap-2">
          <span className="truncate text-[11px] font-semibold uppercase tracking-[0.15em] text-[#9a7b3c]">
            {brandName || "HORLOGE"}
          </span>

          {categoryName && (
            <span className="max-w-[50%] shrink-0 truncate rounded-full bg-stone-100 px-2 py-0.5 text-[10px] text-stone-500">
              {categoryName}
            </span>
          )}
        </div>

        {/* Tên sản phẩm */}
        <Link href={detailHref}>
          <h3 className="mt-2 line-clamp-2 min-h-[3rem] font-display text-base leading-snug text-[#0f1f3d] transition-colors hover:text-[#9a7b3c] md:text-lg">
            {name}
          </h3>
        </Link>

        {/* Giá bán */}
        <div className="mt-auto pt-4">
          <p className="text-[11px] uppercase tracking-wide text-stone-400">
            {isSoldOut ? "Giá tham khảo" : "Giá bán"}
          </p>

          <div className="mt-1 flex flex-wrap items-baseline gap-x-2">
            <p className="text-xl font-bold text-[#0f1f3d]">
              {displayPrice != null ? formatVND(displayPrice) : "Liên hệ"}
            </p>

            {hasDiscount && minOriginalPrice != null && (
              <s className="text-xs text-stone-400">
                {formatVND(minOriginalPrice)}
              </s>
            )}
          </div>

          {/* Hành động */}
          <div className="mt-4 grid grid-cols-2 gap-2 text-xs font-medium">
            <Link
              href={detailHref}
              className="flex items-center justify-center rounded-lg border border-stone-300 py-2.5 text-center text-stone-700 transition-colors hover:border-[#0f1f3d] hover:text-[#0f1f3d]"
            >
              Chi tiết
            </Link>

            <Link
              href={detailHref}
              className={`flex items-center justify-center rounded-lg py-2.5 text-center text-white transition-colors ${
                isSoldOut
                  ? "bg-stone-500 hover:bg-stone-600"
                  : "bg-[#0f1f3d] hover:bg-[#9a7b3c]"
              }`}
            >
              {isSoldOut ? "Xem sản phẩm" : "Chọn mua"}
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}