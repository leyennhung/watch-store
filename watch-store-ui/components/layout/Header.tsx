'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState, useEffect, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';

import { useWishlist } from '@/features/wishlist/hooks/useWishlist';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useAuthUser } from '@/features/auth/hooks/useAuthUser';
import { useCart } from '@/features/cart/hooks/useCart';
import { customerProfileQuery } from '@/features/user/services/user.service';
import { LayoutDashboard, ReceiptText, ShieldCheck } from 'lucide-react';
import {
  HeartIcon,
  BagIcon,
  SearchIcon,
  UserIcon,
  LogoutIcon,
} from '@/components/ui/icons';

const Badge = ({ n }: { n: number }) =>
  n > 0 ? (
    <span className="absolute -right-1 -top-1 h-4 min-w-4 rounded-full bg-[#9a7b3c] px-1 text-center text-[9px] font-semibold leading-4 text-white shadow">
      {n}
    </span>
  ) : null;

export default function Header() {
  const router = useRouter();
  const pathname = usePathname();
  const isAdminPage = pathname === '/admin' || pathname.startsWith('/admin/');

  // Xử lý đăng xuất
  const { handleLogout: logout } = useAuth();

  // Thông tin người dùng đang đăng nhập
  const {
    user,
    userId,
    isCustomer,
    isStaffOrAdmin,
    isLoading: isLoadingAuth,
  } = useAuthUser();
  const { data: profile } = useQuery(customerProfileQuery(!isLoadingAuth && isCustomer ? userId : null));
  const avatarUrl = profile?.avatarUrl;

  // Giỏ hàng lấy từ Backend, chỉ dành cho Customer
  const {
    cartCount,
    isLoading: isLoadingCart,
    isError: isCartError,
  } = useCart(
    !isLoadingAuth && isCustomer ? userId : null,
  );

  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const menuRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const header = headerRef.current;
    if (!header) return;
    const root = document.documentElement;
    const updateHeight = () => root.style.setProperty('--site-header-height', `${header.offsetHeight}px`);
    const observer = new ResizeObserver(updateHeight);
    updateHeight();
    observer.observe(header);
    return () => {
      observer.disconnect();
      root.style.removeProperty('--site-header-height');
    };
  }, []);

  const wishlist = useWishlist(!isLoadingAuth && isCustomer ? userId : null);
  const wishlistCount = wishlist.data?.length ?? 0;

  // Số lượng Cart
  const displayCartCount =
    !isLoadingAuth &&
    isCustomer &&
    !isLoadingCart &&
    !isCartError
      ? cartCount
      : 0;

  // Đóng menu khi click bên ngoài
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target as Node)
      ) {
        setMenuOpen(false);
      }
    }

    document.addEventListener(
      'mousedown',
      handleClickOutside,
    );

    return () =>
      document.removeEventListener(
        'mousedown',
        handleClickOutside,
      );
  }, []);

  // Đăng xuất
  const handleLogout = async () => {
    setMenuOpen(false);
    await logout();
  };

  // Tìm kiếm sản phẩm
  const handleSearch = (
    e: React.FormEvent<HTMLFormElement>,
  ) => {
    e.preventDefault();

    const keyword = searchQuery.trim();

    if (!keyword) return;

    const params = new URLSearchParams({ keyword });

    router.push(`/products?${params.toString()}`);

    setSearchOpen(false);
    setSearchQuery('');
  };

  const actionBtnCls =
    'relative flex h-10 w-10 items-center justify-center rounded-full border border-stone-300/80 bg-white text-stone-700 shadow-sm transition hover:border-[#9a7b3c] hover:text-[#9a7b3c] hover:shadow-md';

  // Lấy chữ cái đầu của tên người dùng
  const getInitials = (name: string) => {
    const normalizedName = name.trim();

    if (!normalizedName) return 'H';

    const words = normalizedName.split(/\s+/);

    return words[words.length - 1]
      .charAt(0)
      .toUpperCase();
  };

  return (
    <header ref={headerRef} className="sticky top-0 z-30 border-b border-stone-200/60 bg-[#fbf8f2]/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-y-3 px-4 py-4 text-xs sm:px-6">

        {/* LOGO */}
        <Link href="/" className="leading-none">
          <span className="block font-display text-xl tracking-[0.3em] text-[#0f1f3d]">
            HORLOGE
          </span>

          <span className="mt-1 block text-[8px] tracking-[0.35em] text-stone-500">
            GENEVE · 1886
          </span>
        </Link>

        {/* THAO TÁC */}
        <div className="ml-auto flex max-w-full flex-wrap items-center justify-end gap-2 sm:gap-3">

          {/* TÌM KIẾM */}
          <div className="relative flex items-center">
            {searchOpen ? (
              <form
                onSubmit={handleSearch}
                className="flex items-center"
              >
                <input
                  type="text"
                  autoFocus
                  placeholder="Tìm kiếm đồng hồ..."
                  value={searchQuery}
                  onChange={(e) =>
                    setSearchQuery(e.target.value)
                  }
                  className="w-44 rounded-full border border-stone-300 bg-white px-4 py-2 text-xs text-stone-800 outline-none transition-all focus:border-[#9a7b3c] sm:w-60"
                />

                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  aria-label="Đóng tìm kiếm"
                  className="ml-2 text-stone-400 hover:text-stone-700"
                >
                  ✕
                </button>
              </form>
            ) : (
              <button
                type="button"
                aria-label="Mở tìm kiếm"
                onClick={() => setSearchOpen(true)}
                className={actionBtnCls}
              >
                <SearchIcon />
              </button>
            )}
          </div>

          {/* TRA CỨU BẢO HÀNH */}
          <Link href="/warranty" aria-label="Tra cứu bảo hành"
            title="Tra cứu bảo hành" className={actionBtnCls}>
            <ShieldCheck size={20} strokeWidth={1.7} />
          </Link>

          
          {!isLoadingAuth && isStaffOrAdmin && !isAdminPage && (
            <Link
              href="/admin/dashboard"
              aria-label="Về Dashboard quản trị"
              title="Về Dashboard quản trị"
              className="inline-flex h-10 items-center gap-2 rounded-full bg-[#0f1f3d] px-3.5 text-xs font-semibold text-white transition hover:bg-[#16305c]"
            >
              <LayoutDashboard size={17} aria-hidden="true" />
              <span className="hidden sm:inline">Dashboard</span>
            </Link>
          )}


          {!isLoadingAuth && !isStaffOrAdmin && <>
          {/* YÊU THÍCH */}
          <Link
            href="/wishlist"
            aria-label={`Danh sách yêu thích (${wishlistCount})`}
            className={actionBtnCls}
          >
            <HeartIcon />

            <Badge n={wishlistCount} />
          </Link>

          {/* GIỎ HÀNG */}
          <Link
            href="/cart"
            aria-label={`Giỏ hàng (${displayCartCount})`}
            aria-busy={isLoadingCart}
            className={actionBtnCls}
          >
            <BagIcon />

            <Badge n={displayCartCount} />
          </Link>
          </>}

          {/* ĐANG ĐỒNG BỘ THÔNG TIN USER */}
          {isLoadingAuth ? (
            <div
              aria-label="Đang tải thông tin tài khoản"
              className="h-10 w-10 animate-pulse rounded-full bg-stone-200"
            />
          ) : user ? (

            /* TÀI KHOẢN ĐÃ ĐĂNG NHẬP */
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() =>
                  setMenuOpen((prev) => !prev)
                }
                aria-label={`Tài khoản hội viên ${user.email}`}
                aria-expanded={menuOpen}
                className="flex items-center gap-2 rounded-full text-left transition hover:opacity-90"
              >
                <span className="relative flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#0f1f3d] text-xs font-semibold text-[#f3e3b0] shadow-md">
                  {avatarUrl
                    ? <Image src={avatarUrl} alt="" fill sizes="40px" unoptimized className="object-cover" />
                    : getInitials(user.fullName)}
                </span>
                <span className="min-w-0 max-w-24 sm:max-w-44">
                  <span title={user.fullName} className="block truncate font-semibold text-[#0f1f3d]">{user.fullName}</span>
                  <span title={user.email} className="mt-0.5 block truncate text-[11px] text-stone-600">{user.email}</span>
                </span>
              </button>

              {/* DROPDOWN MENU */}
              {menuOpen && (
                <div className="absolute right-0 mt-2 w-52 rounded-xl border border-stone-200 bg-white p-2 shadow-xl">

                  {/* HỒ SƠ */}
                  <Link
                    href="/profile"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-stone-700 transition hover:bg-[#fbf8f2]"
                  >
                  <UserIcon />
                    Thông tin tài khoản
                  </Link>

                  {isCustomer && !isStaffOrAdmin && (
                    <Link
                      href="/orders"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2 rounded-lg px-3 py-2 text-stone-700 transition hover:bg-[#fbf8f2]"
                    >
                      <ReceiptText size={20} strokeWidth={1.7} aria-hidden="true" />
                      Đơn hàng của tôi
                    </Link>
                  )}

                  {/* ĐĂNG XUẤT */}
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-red-600 transition hover:bg-red-50"
                  >
                    <LogoutIcon />
                    Đăng xuất
                  </button>
                </div>
              )}
            </div>
          ) : (

            /* CHƯA ĐĂNG NHẬP */
            <Link
              href="/login"
              className="rounded-full bg-[#0f1f3d] px-5 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-white shadow-sm transition hover:bg-[#16305c]"
            >
              Đăng nhập
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
