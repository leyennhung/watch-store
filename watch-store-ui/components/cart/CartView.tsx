'use client';
import Link from 'next/link';
import { formatVND } from '@/lib/format';
import { getItem } from '@/lib/catalog';
import { availableQty } from '@/lib/format';
import { useStore } from '../StoreProvider';
import CartLine from './CartLine';
import ServicesPanel from './ServicesPanel';
import OrderSummary from './OrderSummary';
import CrossSell from './CrossSell';

export default function CartView() {
  const { cart, ready, setQty, removeFromCart } = useStore();

  const lines = cart.flatMap((l) => { const item = getItem(l.id); return item ? [{ ...l, item }] : []; });
  const count = lines.reduce((n, l) => n + l.qty, 0);
  const subtotal = lines.reduce((n, l) => n + l.item.price * l.qty, 0);
  const blocked = lines.some((l) => l.item.kind === 'watch' && (l.item.p.status === 'OUT_OF_STOCK' || availableQty(l.item.p) <= 0));

  return (
    <>
      <div className="mx-auto max-w-6xl px-6 pt-6 text-[11px] text-stone-500">
        <Link href="/" className="hover:text-[#9a7b3c]">Trang chủ</Link> / Giỏ hàng
      </div>

      <div className="mx-auto flex max-w-6xl flex-wrap items-end justify-between gap-3 px-6 pt-4">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="font-display text-4xl text-[#0f1f3d]">Giỏ Hàng Của Bạn</h1>
          {ready && lines.length > 0 && (
            <span className="rounded bg-amber-100 px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-amber-800">
              {String(lines.length).padStart(2, '0')} sản phẩm
            </span>
          )}
        </div>
        <Link href="/#collection" className="text-xs text-stone-500 hover:text-[#9a7b3c]">← Tiếp tục xem sản phẩm</Link>
      </div>

      {!ready ? (
        <p className="mx-auto max-w-6xl px-6 py-24 text-center text-sm text-stone-400">Đang tải giỏ hàng…</p>
      ) : lines.length === 0 ? (
        <div className="mx-auto my-12 max-w-xl rounded-xl border border-dashed border-stone-300 bg-white p-12 text-center">
          <p className="font-display text-2xl text-[#0f1f3d]">Giỏ hàng đang trống</p>
          <p className="mt-2 text-sm text-stone-500">Hãy khám phá bộ sưu tập và chọn kiệt tác dành cho bạn.</p>
          <div className="mt-6 flex justify-center gap-3 text-xs font-medium">
            <Link href="/search" className="rounded bg-[#0f1f3d] px-5 py-3 text-white">Khám phá bộ sưu tập</Link>
            <Link href="/wishlist" className="rounded border border-stone-300 px-5 py-3">Xem yêu thích</Link>
          </div>
        </div>
      ) : (
        <div className="mx-auto grid max-w-6xl gap-6 px-6 py-8 lg:grid-cols-[1fr_360px]">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#9a7b3c]/30 bg-[#9a7b3c]/5 px-4 py-3 text-xs">
              <span><b className="text-[#0f1f3d]">Dịch vụ giao hàng.</b> <span className="text-stone-600">Vận chuyển, kiểm tra trước khi nhận.</span></span>
              <span className="rounded bg-white px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#9a7b3c]">Bảo hiểm 100%</span>
            </div>

            {lines.map((l) =>
              l.item.kind === 'watch' ? (
                <CartLine key={l.id} p={l.item.p} qty={l.qty} />
              ) : (
                <article key={l.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-stone-200 bg-white p-4 text-xs">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-[#9a7b3c]">{l.item.a.tag}</p>
                    <p className="font-display text-lg text-[#0f1f3d]">{l.item.a.name}</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="flex items-center rounded border border-stone-300">
                      <button onClick={() => setQty(l.id, l.qty - 1)} disabled={l.qty <= 1} className="px-3 py-1.5 disabled:opacity-30" aria-label="Giảm">−</button>
                      <span className="w-8 text-center">{l.qty}</span>
                      <button onClick={() => setQty(l.id, l.qty + 1)} className="px-3 py-1.5" aria-label="Tăng">+</button>
                    </div>
                    <span className="w-28 text-right font-semibold">{formatVND(l.item.price * l.qty)}</span>
                    <button onClick={() => removeFromCart(l.id)} className="text-stone-500 hover:text-red-600">✕ Xóa</button>
                  </div>
                </article>
              ),
            )}

            <ServicesPanel />

            <section className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-stone-200 bg-[#f3eee3] p-5">
              <div>
                <h2 className="font-display text-lg text-[#0f1f3d]">Cần tư vấn trực tiếp từ Chuyên gia Đồng hồ?</h2>
                <p className="text-[11px] text-stone-500">Chuyên viên sẵn sàng hỗ trợ về cấu hình, bảo hành và lịch giao hàng.</p>
              </div>
              <div className="flex gap-2 text-[11px] font-medium uppercase tracking-wider">
                <a href="tel:+41228199000" className="rounded border border-stone-300 bg-white px-4 py-2.5">Gọi Concierge</a>
                <a href="#" className="rounded bg-[#0f1f3d] px-4 py-2.5 text-white">Nhắn Zalo/Viber</a>
              </div>
            </section>
          </div>

          <OrderSummary subtotal={subtotal} blocked={blocked} itemCount={count} />
        </div>
      )}

      <CrossSell />
    </>
  );
}