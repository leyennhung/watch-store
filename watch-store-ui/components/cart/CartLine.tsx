'use client';
import Link from 'next/link';
import type { Product } from '@/types/watch';
import { availableQty, formatVND, mainImage } from '@/lib/format';
import { formatUSD } from '@/lib/money';
import { movementTypeLabel } from '@/lib/products';
import { useStore } from '../StoreProvider';

export default function CartLine({ p, qty }: { p: Product; qty: number }) {
  const { setQty, removeFromCart, toggleWishlist, inWishlist } = useStore();
  const s = p.specification;
  const avail = availableQty(p);
  const sold = p.status === 'OUT_OF_STOCK' || avail <= 0;
  const unit = Number(p.sale_price ?? p.original_price);
  const wished = inWishlist(p.id);

  return (
    <article className="rounded-xl border border-stone-200 bg-white p-4">
      <div className="flex gap-4">
        <Link href={`/products/${p.slug}`} className="h-28 w-28 shrink-0 overflow-hidden rounded-lg bg-stone-100 sm:h-36 sm:w-36">
          {mainImage(p) && <img src={mainImage(p)} alt={p.name} className="h-full w-full object-cover" />}
        </Link>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-[#9a7b3c]">{p.brand?.name} · {p.collection?.name}</p>
              <Link href={`/products/${p.slug}`} className="font-display text-xl leading-snug text-[#0f1f3d] hover:text-[#9a7b3c]">{p.name}</Link>
              <p className="text-[11px] text-stone-500">Mã SP · Ref: {p.sku}</p>
            </div>
            <div className="text-right">
              <p className="text-lg font-semibold text-[#0f1f3d]">{formatVND(unit * qty)}</p>
              {/* <p className="text-[11px] text-stone-400">≈ {formatUSD(unit * qty)}</p> */}
              {qty > 1 && <p className="text-[10px] text-stone-400">{formatVND(unit)} / chiếc</p>}
            </div>
          </div>

          <ul className="mt-3 space-y-1 rounded bg-[#f6f2e9] p-3 text-[11px] text-stone-600">
            <li><b>Chất liệu:</b> {s?.case_material}, Ø{Number(s?.case_diameter_mm)}mm, kính {s?.crystal}</li>
            <li><b>Bộ máy:</b> {p.movement?.name} · {p.movement ? movementTypeLabel[p.movement.type] : ''}</li>
            <li><b>Dây đeo:</b> {s?.strap_material} {s?.strap_color?.toLowerCase()}</li>
          </ul>

          <p className={`mt-2 text-[11px] ${sold ? 'text-red-600' : 'text-emerald-700'}`}>
            {sold ? '● Tạm hết hàng — vui lòng liên hệ Concierge để đặt trước.' : avail <= 5 ? `● Sẵn hàng — chỉ còn ${avail} chiếc tại Genève.` : '● Sẵn hàng tại Genève, giao trong 2–3 ngày làm việc.'}
          </p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-stone-100 pt-3 text-xs">
        <div className="flex items-center gap-3">
          <div className="flex items-center rounded border border-stone-300">
            <button onClick={() => setQty(p.id, qty - 1)} disabled={qty <= 1} className="px-3 py-1.5 disabled:opacity-30" aria-label="Giảm">−</button>
            <span className="w-8 text-center" aria-live="polite">{qty}</span>
            <button onClick={() => setQty(p.id, Math.min(qty + 1, Math.max(avail, 1)))} disabled={qty >= avail} className="px-3 py-1.5 disabled:opacity-30" aria-label="Tăng">+</button>
          </div>
          <span className="text-[11px] text-stone-400">{sold ? '' : `Tối đa ${avail} chiếc`}</span>
        </div>
        <div className="flex items-center gap-4 text-stone-500">
          {/* <Link href={`/products/${p.slug}`} className="hover:text-[#9a7b3c]">Chỉnh sửa cấu hình</Link> */}
          <button onClick={() => toggleWishlist(p.id)} aria-pressed={wished} className={wished ? 'text-[#9a7b3c]' : 'hover:text-[#9a7b3c]'}>
            {wished ? '♥ Đã yêu thích' : '♡ Yêu thích'}
          </button>
          <button onClick={() => removeFromCart(p.id)} className="hover:text-red-600">✕ Xóa</button>
        </div>
      </div>
    </article>
  );
}