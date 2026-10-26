'use client';
import { ACCESSORIES } from '@/lib/catalog';
import { formatVND } from '@/lib/format';
import { useStore } from '../StoreProvider';
import AddToCartButton from '../ui/AddToCartButton';

export default function CrossSell() {
  const { inCart } = useStore();
  return (
    <section className="mx-auto max-w-6xl px-6 pb-16">
      <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#9a7b3c]">Phụ kiện tinh tuyển</p>
      <h2 className="mt-2 font-display text-3xl text-[#0f1f3d]">Thường Được Mua Cùng Tuyệt Tác Của Bạn</h2>
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {ACCESSORIES.map((a) => (
          <article key={a.id} className="flex flex-col rounded-xl border border-stone-200 bg-white p-4">
            <div className="aspect-[16/9] rounded-lg bg-gradient-to-br from-[#efe8d8] to-[#dcd2bb]" aria-hidden />
            <p className="mt-3 text-[10px] font-semibold uppercase tracking-wider text-[#9a7b3c]">{a.tag}</p>
            <h3 className="font-display text-lg text-[#0f1f3d]">{a.name}</h3>
            <p className="mt-1 text-xs text-stone-500">{a.blurb}</p>
            <div className="mt-auto flex items-center justify-between pt-4">
              <span className="text-sm font-semibold text-[#0f1f3d]">{formatVND(a.price)}</span>
              <AddToCartButton id={a.id} disabled={inCart(a.id)} className="rounded bg-[#0f1f3d] px-3 py-2 text-[11px] font-medium uppercase tracking-wider text-white disabled:opacity-40">
                {inCart(a.id) ? 'Trong giỏ' : 'Thêm vào giỏ'}
              </AddToCartButton>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}