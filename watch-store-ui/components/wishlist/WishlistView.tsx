'use client';
import Link from 'next/link';
import { useMemo } from 'react';
import { allProducts } from '@/lib/products';
import { availableQty, formatVND } from '@/lib/format';
import { formatUSD } from '@/lib/money';
import { useStore } from '../StoreProvider';
import WishlistItem from './WishlistItem';
import WishlistSupport from './WishlistSupport';
import AddToCartButton from '../ui/AddToCartButton';

const priceOf = (sale: string | number | null, orig: string | number) => Number(sale ?? orig);

export default function WishlistView() {
  const { wishlist, ready, toggleWishlist } = useStore();

  const items = useMemo(() => wishlist.flatMap((id) => allProducts.find((p) => p.id === id) ?? []), [wishlist]);
  const total = items.reduce((n, p) => n + priceOf(p.sale_price, p.original_price), 0);
  const readyNow = items.filter((p) => availableQty(p) > 0 && p.status !== 'OUT_OF_STOCK').length;
  const listCode = useMemo(() => {
    const h = [...wishlist.join('')].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
    return `WL-${h.toString(36).toUpperCase().padStart(6, '0').slice(0, 6)}`;
  }, [wishlist]);
  const feature = useMemo(
    () => [...allProducts].filter((p) => !wishlist.includes(p.id)).sort((a, b) => Number(b.original_price) - Number(a.original_price))[0],
    [wishlist],
  );

  function exportCsv() {
    const rows = [['Ma SP', 'Ten', 'Gia (VND)', 'Tinh trang'], ...items.map((p) => [p.sku, p.name, String(priceOf(p.sale_price, p.original_price)), availableQty(p) > 0 ? 'Con hang' : 'Het hang'])];
    const csv = '\uFEFF' + rows.map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(',')).join('\n');
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' })), download: `${listCode}.csv` });
    a.click();
    URL.revokeObjectURL(a.href);
  }

  const mailto = `mailto:concierge@horloge.example?subject=${encodeURIComponent(`Danh sách yêu thích ${listCode}`)}&body=${encodeURIComponent(items.map((p) => `- ${p.name} (${p.sku})`).join('\n'))}`;

  return (
    <>
      <div className="mx-auto max-w-6xl px-6 pt-6 text-[11px] text-stone-500">
        <Link href="/" className="hover:text-[#9a7b3c]">Trang chủ</Link> / Danh sách yêu thích
      </div>

      <section className="mx-auto grid max-w-6xl gap-8 px-6 pb-8 pt-6 lg:grid-cols-[1fr_340px]">
        <div>
          <h1 className="font-display text-4xl text-[#0f1f3d] md:text-5xl">Danh Sách Đồng Hồ Yêu Thích</h1>
          <p className="mt-3 max-w-lg text-sm leading-relaxed text-stone-600">
            Những mẫu đồng hồ bạn yêu thích.
          </p>
          <div className="mt-5 flex flex-wrap gap-3 text-[11px] font-medium uppercase tracking-wider">
            <a href={items.length ? mailto : undefined} aria-disabled={!items.length}
              className={`rounded bg-[#0f1f3d] px-4 py-3 text-white ${items.length ? '' : 'pointer-events-none opacity-40'}`}>Tải danh sách</a>
            {/* <button onClick={exportCsv} disabled={!items.length} className="rounded border border-stone-300 px-4 py-3 disabled:opacity-40">Tải danh sách (CSV)</button> */}
          </div>
        </div>

        {/* <aside className="rounded-xl border border-stone-200 bg-white p-5">
          <div className="flex justify-between text-[10px] uppercase tracking-wider text-stone-500">
            <span>Mã danh sách</span><b className="text-stone-800">{ready ? listCode : '—'}</b>
          </div>
          <div className="mt-3 rounded-lg bg-[#f6f2e9] p-4">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-stone-500">Tổng giá trị dự kiến</p>
            <p className="mt-1 text-2xl font-semibold text-[#0f1f3d]">{formatUSD(total)}</p>
            <p className="text-[11px] text-stone-500">≈ {formatVND(total)}</p>
          </div>
          <p className="mt-3 text-[11px] text-stone-500">Giao hàng dự kiến: sẵn hàng 2–3 ngày · đặt trước theo lịch sản xuất.</p>
          <Link href="/#salon" className="mt-4 block rounded border border-stone-300 py-2.5 text-center text-[11px] font-medium uppercase tracking-wider hover:bg-stone-50">Đặt lịch thử tại salon</Link>
        </aside> */}
      </section>

      <section className="mx-auto max-w-6xl px-6 pb-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200 pb-3">
          <h2 className="font-display text-2xl text-[#0f1f3d]">
            Sản Phẩm Yêu Thích ({String(items.length).padStart(2, '0')}) <span className="ml-2 align-middle text-[10px] font-semibold uppercase tracking-wider text-[#9a7b3c]">{readyNow} có sẵn</span>
          </h2>
          <span className="text-[11px] text-stone-400">Giá hiển thị:  VND </span>
        </div>

        {!ready ? (
          <p className="py-16 text-center text-sm text-stone-400">Đang tải danh sách…</p>
        ) : items.length === 0 ? (
          <div className="mx-auto my-10 max-w-xl rounded-xl border border-dashed border-stone-300 bg-white p-12 text-center">
            <p className="font-display text-2xl text-[#0f1f3d]">Chưa có mẫu nào trong danh sách</p>
            <p className="mt-2 text-sm text-stone-500">Bấm biểu tượng ♡ trên sản phẩm để lưu lại các mẫu bạn quan tâm.</p>
            <Link href="/search" className="mt-6 inline-block rounded bg-[#0f1f3d] px-5 py-3 text-xs font-medium text-white">Khám phá</Link>
          </div>
        ) : (
          <div className="mt-5 space-y-4">{items.map((p) => <WishlistItem key={p.id} p={p} />)}</div>
        )}
      </section>

      <WishlistSupport total={total} />

      {ready && feature && (
        <section className="mx-auto max-w-6xl px-6 pb-16">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#9a7b3c]">Gợi ý phù hợp cho bạn</p>
          {/* <h2 className="mt-2 font-display text-3xl text-[#0f1f3d]">Hoàn Thiện Bộ Sưu Tập Đồng Hồ Của Bạn</h2> */}
          <div className="mt-6 grid items-center gap-6 rounded-2xl border border-stone-200 bg-white p-6 md:grid-cols-2">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-[#9a7b3c]">{feature.collection?.name}</p>
              <h3 className="mt-1 font-display text-2xl text-[#0f1f3d]">{feature.name}</h3>
              <p className="mt-2 text-sm text-stone-600">{feature.description}</p>
              <p className="mt-4 text-xl font-semibold text-[#0f1f3d]">{formatVND(feature.sale_price ?? feature.original_price)}</p>
              <div className="mt-4 flex gap-2 text-[11px] font-medium uppercase tracking-wider">
                <button onClick={() => toggleWishlist(feature.id)} className="rounded bg-[#0f1f3d] px-4 py-2.5 text-white">Thêm vào danh sách</button>
                <Link href={`/products/${feature.slug}`} className="rounded border border-stone-300 px-4 py-2.5">Xem chi tiết</Link>
              </div>
            </div>
            <div className="aspect-[4/3] overflow-hidden rounded-xl bg-stone-100">
              {feature.images?.[0] && <img src={feature.images[0].url} alt={feature.name} className="h-full w-full object-cover" />}
            </div>
          </div>
        </section>
      )}
    </>
  );
}