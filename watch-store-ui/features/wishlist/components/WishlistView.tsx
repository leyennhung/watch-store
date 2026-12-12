'use client';

import Link from 'next/link';
import { ArrowRight, Heart } from 'lucide-react';
import { useAuthUser } from '@/features/auth/hooks/useAuthUser';
import { useWishlist } from '@/features/wishlist/hooks/useWishlist';
import WishlistItem from './WishlistItem';

const button = 'inline-block rounded-md bg-[#0f1f3d] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#16305c]';
const panel = 'rounded-xl border border-stone-200 bg-white p-6 text-sm text-stone-600';

export default function WishlistView() {
  const { userId, isLoading, isAuthenticated, isCustomer } = useAuthUser();
  const customerId = isCustomer ? userId : null;
  const wishlist = useWishlist(customerId);

  return (
    <main className="mx-auto max-w-6xl space-y-5 px-4 py-6 text-[#0f1f3d] sm:px-6 sm:py-9">
      <nav aria-label="Điều hướng" className="text-xs text-stone-600">
        <Link href="/" className="hover:text-[#9a7b3c]">Trang chủ</Link> / Yêu thích
      </nav>
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[#e6dcc8] pb-4 sm:pb-5">
        <div>
          <h1 className="font-display text-3xl leading-tight sm:text-4xl">Danh sách yêu thích</h1>
          {wishlist.data && customerId && <p className="mt-2 text-sm text-stone-600">{wishlist.data.length} sản phẩm đã lưu</p>}
        </div>
        {!!wishlist.data?.length && customerId && <Link href="/products"
          className="inline-flex items-center gap-2 rounded-lg border border-[#ddd0b8] bg-white px-3 py-2 text-xs font-semibold text-[#0f1f3d] hover:border-[#9a7b3c]">
          Xem thêm đồng hồ <ArrowRight size={15} aria-hidden="true" />
        </Link>}
      </header>
      {isLoading ? <p role="status" className={panel}>Đang kiểm tra tài khoản…</p>
        : !customerId ? (
          <div className={panel + ' space-y-3'}>
            <p>{isAuthenticated ? 'Danh sách yêu thích dành cho tài khoản khách hàng.' : 'Đăng nhập để xem và lưu đồng hồ yêu thích của bạn.'}</p>
            {!isAuthenticated && <Link href="/login" className={button}>Đăng nhập</Link>}
          </div>
        ) : wishlist.isPending ? <p role="status" className={panel}>Đang tải danh sách yêu thích…</p>
        : wishlist.isError ? (
          <div role="alert" className={panel + ' flex flex-wrap items-center justify-between gap-3'}>
            <span>{wishlist.error.message}</span>
            <button type="button" onClick={() => void wishlist.refetch()} className={button}>Thử lại</button>
          </div>
        ) : wishlist.data?.length ? (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 sm:gap-5">
            {wishlist.data.map(item => <li key={item.productId} className="min-w-0"><WishlistItem item={item} userId={customerId} /></li>)}
          </ul>
        ) : (
          <div className={panel + ' grid justify-items-center gap-3 py-12 text-center'}>
            <span className="grid size-14 place-items-center rounded-full bg-[#f4efe4] text-[#9a7b3c]"><Heart size={24} aria-hidden="true" /></span>
            <p>Bạn chưa lưu sản phẩm yêu thích nào.</p>
            <Link href="/products" className={button}>Xem sản phẩm</Link>
          </div>
        )}
    </main>
  );
}
