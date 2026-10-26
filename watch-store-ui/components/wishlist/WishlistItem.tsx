'use client';
import Link from 'next/link';
import type { Product } from '@/types/watch';
import { availableQty, discountPercent, formatVND, mainImage } from '@/lib/format';
import { formatUSD } from '@/lib/money';
import { useStore } from '../StoreProvider';
import AddToCartButton from '../ui/AddToCartButton';

export default function WishlistItem({ p }: { p: Product }) {
  const { toggleWishlist, inCart } = useStore();
  const s = p.specification;
  const avail = availableQty(p);
  const sold = p.status === 'OUT_OF_STOCK' || avail <= 0;
  const off = discountPercent(p);
  const price = Number(p.sale_price ?? p.original_price);

  const status = sold ? { t: 'Hết hàng', c: 'bg-stone-200 text-stone-700' }
    : avail <= 2 ? { t: 'Sắp hết hàng', c: 'bg-red-50 text-red-700' }
      : { t: 'Có sẵn ngay', c: 'bg-emerald-50 text-emerald-700' };

  const config: [string, string | undefined][] = [
    ['Vỏ máy', s?.case_material],
    ['Mặt số', s?.dial_color],
    ['Dây đeo', [s?.strap_material, s?.strap_color].filter(Boolean).join(' · ')],
  ];

  return (
    <article className="grid gap-5 rounded-xl border border-stone-200 bg-white p-4 sm:grid-cols-[220px_1fr]">
      <Link href={`/products/${p.slug}`} className="relative block aspect-square overflow-hidden rounded-lg bg-stone-100">
        <span className="absolute left-2 top-2 rounded bg-white/90 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-stone-600">{p.collection?.name}</span>
        {mainImage(p) && <img src={mainImage(p)} alt={p.name} className="h-full w-full object-cover" />}
      </Link>

      <div className="flex flex-col">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-stone-500">{p.brand?.name} · {p.movement?.name}</p>
            <Link href={`/products/${p.slug}`} className="font-display text-2xl leading-snug text-[#0f1f3d] hover:text-[#9a7b3c]">{p.name}</Link>
            <p className="text-[11px] text-stone-500">REF: {p.sku}</p>
          </div>
          <div className="text-right">
            <span className={`rounded px-2 py-1 text-[10px] font-semibold uppercase tracking-wider ${status.c}`}>{status.t}</span>
            <p className="mt-2 text-xl font-semibold text-[#0f1f3d]">{formatVND(price)}</p>
            {/* <p className="text-[11px] text-stone-500">{formatVND(price)}</p> */}
            {off > 0 && <p className="text-[10px] text-amber-700">Đang giảm {off}%</p>}
          </div>
        </div>

        <p className="mt-3 text-[11px] text-stone-600">
          {sold ? 'Tạm hết hàng — Concierge có thể đặt trước theo lịch sản xuất kế tiếp.'
            : avail <= 2 ? `Chỉ còn ${avail} chiếc tại Genève. Giữ chỗ sớm để không bỏ lỡ.`
              : 'Sẵn hàng, giao trong 2–3 ngày làm việc.'}
        </p>

        <div className="mt-3">
          <p className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-stone-500">Cấu hình yêu thích của bạn</p>
          <div className="grid grid-cols-3 gap-2">
            {config.map(([k, v]) => (
              <div key={k} className="rounded bg-[#f6f2e9] p-2">
                <p className="text-[9px] uppercase tracking-wider text-stone-400">{k}</p>
                <p className="text-[11px] font-medium text-stone-700">{v ?? '—'}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2 pt-1 text-[11px] font-medium uppercase tracking-wider">
          {sold ? (
            <a href="tel:+41228199000" className="rounded bg-[#0f1f3d] px-4 py-2.5 text-white">Liên hệ đặt trước</a>
          ) : (
            <AddToCartButton id={p.id} className="rounded bg-[#0f1f3d] px-4 py-2.5 text-white">
              {inCart(p.id) ? 'Thêm 1 chiếc nữa' : 'Thêm vào giỏ'}
            </AddToCartButton>
          )}
          <Link href="/#salon" className="rounded border border-stone-300 px-4 py-2.5">Hẹn thử tại salon</Link>
          <button onClick={() => toggleWishlist(p.id)} aria-label={`Xóa ${p.name} khỏi yêu thích`} className="ml-auto text-stone-400 hover:text-red-600">🗑 Xóa</button>
        </div>
      </div>
    </article>
  );
}