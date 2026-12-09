'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, Heart, Watch } from 'lucide-react';
import { formatVND } from '@/lib/format';
import { useWishlistItem } from '@/features/wishlist/hooks/useWishlist';
import type { WishlistItem as Item } from '@/features/wishlist/types/wishlist.type';

export default function WishlistItem({ item, userId }: { item: Item; userId: string }) {
  const { setSaved, pending } = useWishlistItem(userId, item.productId);
  const href = item.slug ? '/products/' + encodeURIComponent(item.slug) : null;
  const status = !href ? 'Không còn mở bán' : item.inStock ? 'Còn hàng' : 'Hết hàng';
  const picture = item.imageUrl
    ? <Image src={item.imageUrl} alt="" fill unoptimized sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
      className="object-contain p-5 transition-transform duration-300 motion-safe:group-hover:scale-105 sm:p-7" />
    : <Watch size={42} strokeWidth={1.2} aria-hidden="true" className="text-[#b5a484]" />;
  const pictureClass = 'relative grid aspect-[4/3] w-full place-items-center overflow-hidden bg-[#f7f3eb]';

  return (
    <article className="group relative flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white transition-[border-color,box-shadow] hover:border-[#9a7b3c]/50 hover:shadow-[0_12px_32px_-16px_rgba(15,31,61,0.28)]">
      <div className="relative">
        {href ? <Link href={href} aria-label={'Xem chi tiết ' + item.name} className={pictureClass}>{picture}</Link>
          : <div className={pictureClass}>{picture}</div>}
        <span className={'pointer-events-none absolute left-3 top-3 rounded-full px-2.5 py-1 text-[11px] font-semibold ' +
          (item.inStock ? 'bg-emerald-50 text-emerald-800' : 'bg-stone-100 text-stone-700')}>
          {status}
        </span>
        <button type="button" onClick={() => setSaved(false)} disabled={pending}
          title="Bỏ yêu thích" aria-label={'Bỏ yêu thích ' + item.name}
          className="absolute right-3 top-3 grid size-9 place-items-center rounded-full border border-stone-200 bg-white text-[#9a7b3c] shadow-sm transition hover:border-red-200 hover:bg-red-50 hover:text-red-700 disabled:opacity-50">
          <Heart size={17} fill="currentColor" aria-hidden="true" />
        </button>
      </div>
      <div className="flex min-w-0 flex-1 flex-col px-4 pb-4 pt-3.5 sm:px-5 sm:pb-5">
        {item.brandName && <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#8a6a2d]">{item.brandName}</p>}
        <h2 className="font-display text-lg leading-snug text-[#0f1f3d] [overflow-wrap:anywhere] sm:text-xl">
          {href ? <Link href={href} className="hover:text-[#8a6a2d]">{item.name}</Link> : item.name}
        </h2>
        {item.price != null && (
          <p className="mt-2 text-sm font-semibold tabular-nums text-[#0f1f3d]">
            <span className="mr-1 text-xs font-normal text-stone-500">Từ</span>{formatVND(item.price)}
          </p>
        )}
        {href && <div className="mt-auto pt-4">
          <Link href={href} className="flex min-h-10 items-center justify-between gap-2 rounded-lg bg-[#0f1f3d] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#16305c]">
            Xem chi tiết <ArrowUpRight size={15} aria-hidden="true" />
          </Link>
        </div>}
      </div>
    </article>
  );
}
