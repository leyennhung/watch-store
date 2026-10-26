import Link from 'next/link';
import type { Product } from '@/types/watch';
import { availableQty, discountPercent, formatVND, mainImage } from '@/lib/format';
import AddToCartButton from './ui/AddToCartButton';
import WishlistButton from './WishlistButton';

export default function ProductCard({ p }: { p: Product }) {
  const avail = availableQty(p);
  const sold = p.status === 'OUT_OF_STOCK' || avail <= 0;
  const off = discountPercent(p);
  const s = p.specification;
  return (
    <article className="flex flex-col rounded-lg border border-stone-200 bg-white p-3 shadow-sm">
      <div className="relative aspect-[4/5] overflow-hidden rounded bg-stone-100">
        <span className="absolute left-2 top-2 z-10 rounded bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-800">
          {sold ? 'Hết hàng' : off ? `Giảm ${off}%` : p.collection?.name}
        </span>
        <WishlistButton
          id={p.id}
          className="absolute right-2 top-2 z-10 flex h-7 w-7 items-center justify-center rounded-full bg-white/90 text-base shadow-sm"
        />
        <Link href={`/products/${p.slug}`} aria-label={p.name}>
          {mainImage(p) && <img src={mainImage(p)} alt={p.name} className="h-full w-full object-cover" loading="lazy" />}
        </Link>
      </div>
      <p className="mt-3 text-[11px] text-stone-500">REF: {p.sku}</p>
      <h3 className="font-display text-lg leading-snug text-[#0f1f3d]">{p.name}</h3>
      <p className="mt-1 text-xs text-stone-500">{p.movement?.name} · {s?.case_diameter_mm}mm · {s?.case_material}</p>
      <div className="mt-auto pt-3">
        <p className="text-[11px] text-stone-500">Giá niêm yết</p>
        {p.sale_price ? (
          <p>
            <span className="text-lg font-semibold text-[#0f1f3d]">{formatVND(p.sale_price)}</span>{' '}
            <s className="text-xs text-stone-400">{formatVND(p.original_price)}</s>
          </p>
        ) : (
          <p className="text-lg font-semibold text-[#0f1f3d]">{formatVND(p.original_price)}</p>
        )}
        <p className="text-[11px] text-stone-500">Bảo hành {p.warranty?.duration} {p.warranty?.unit === 'YEAR' ? 'năm' : 'tháng'}</p>
        <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
          <Link href={`/products/${p.slug}`} className="rounded border border-stone-300 py-2 text-center hover:bg-stone-50">Chi tiết</Link>
          {sold ? (
            <a href="tel:+41228199000" className="rounded bg-[#0f1f3d] py-2 text-center text-white">Liên hệ</a>
          ) : (
            <AddToCartButton id={p.id} max={avail} className="rounded bg-[#0f1f3d] py-2 text-white disabled:opacity-40">
              Thêm vào giỏ
            </AddToCartButton>
          )}
        </div>
      </div>
    </article>
  );
}