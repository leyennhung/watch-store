'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, useEffect, useRef, useSyncExternalStore } from 'react';
import { useStore } from '@/components/StoreProvider';
import { HeartIcon, BagIcon, SearchIcon, UserIcon, LogoutIcon } from '@/components/ui/icons';
import { authService } from '@/features/auth/services/auth.service';

interface UserInfo {
  fullName: string;
  email: string;
}

const Badge = ({ n }: { n: number }) =>
  n > 0 ? (
    <span className="absolute -right-1 -top-1 h-4 min-w-4 rounded-full bg-[#9a7b3c] px-1 text-center text-[9px] font-semibold leading-4 text-white shadow">
      {n}
    </span>
  ) : null;

function subscribe(callback: () => void) {
  window.addEventListener('storage', callback);
  return () => window.removeEventListener('storage', callback);
}

function getSnapshot(): string | null {
  return localStorage.getItem('userInfo');
}

function getServerSnapshot(): string | null {
  return null;
}

export default function Header() {
  const router = useRouter();
  const { cartCount, wishlist, ready } = useStore();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const menuRef = useRef<HTMLDivElement>(null);

  const rawUser = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  let user: UserInfo | null = null;
  if (rawUser) {
    try {
      user = JSON.parse(rawUser);
    } catch {
      user = null;
    }
  }

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = async () => {
    await authService.logout();
    setMenuOpen(false);
    window.location.href = '/login';
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchOpen(false);
    }
  };

  // Tăng kích thước nút tròn lên 40px (h-10 w-10) và làm rõ viền (border-stone-300)
  const actionBtnCls =
    'relative flex h-10 w-10 items-center justify-center rounded-full border border-stone-300/80 bg-white text-stone-700 shadow-sm transition hover:border-[#9a7b3c] hover:text-[#9a7b3c] hover:shadow-md';

  const getInitials = (name: string) => {
    if (!name) return 'H';
    const words = name.trim().split(' ');
    return words[words.length - 1].charAt(0).toUpperCase();
  };

  return (
    <header className="sticky top-0 z-30 border-b border-stone-200/60 bg-[#fbf8f2]/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4 text-xs">
        {/* LOGO */}
        <Link href="/" className="leading-none">
          <span className="block font-display text-xl tracking-[0.3em] text-[#0f1f3d]">HORLOGE</span>
          <span className="mt-1 block text-[8px] tracking-[0.35em] text-stone-500">GENEVE · 1886</span>
        </Link>

        {/* CÁC THAO TÁC / ACTIONS */}
        <div className="flex items-center gap-3">
          {/* TÌM KIẾM */}
          <div className="relative flex items-center">
            {searchOpen ? (
              <form onSubmit={handleSearch} className="flex items-center">
                <input
                  type="text"
                  autoFocus
                  placeholder="Tìm kiếm đồng hồ..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-44 rounded-full border border-stone-300 bg-white px-4 py-2 text-xs text-stone-800 outline-none transition-all focus:border-[#9a7b3c] sm:w-60"
                />
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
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

          {/* YÊU THÍCH */}
          <Link
            href="/wishlist"
            aria-label={`Danh sách yêu thích${ready ? ` (${wishlist.length})` : ''}`}
            className={actionBtnCls}
          >
            <HeartIcon />
            <Badge n={ready ? wishlist.length : 0} />
          </Link>

          {/* GIỎ HÀNG */}
          <Link
            href="/cart"
            aria-label={`Giỏ hàng${ready ? ` (${cartCount})` : ''}`}
            className={actionBtnCls}
          >
            <BagIcon />
            <Badge n={ready ? cartCount : 0} />
          </Link>

          {/* KHU VỰC TÀI KHOẢN (AVATAR HOẶC NÚT ĐĂNG NHẬP) */}
          {user ? (
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenuOpen(!menuOpen)}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-[#0f1f3d] text-xs font-semibold text-[#f3e3b0] shadow-md transition hover:opacity-90"
                aria-label="Tài khoản hội viên"
              >
                {getInitials(user.fullName)}
              </button>

              {/* DROPDOWN MENU */}
              {menuOpen && (
                <div className="absolute right-0 mt-2 w-52 rounded-xl border border-stone-200 bg-white p-2 shadow-xl">
                  <div className="border-b border-stone-100 px-3 py-2">
                    <p className="truncate font-semibold text-stone-800">{user.fullName}</p>
                    <p className="truncate text-[10px] text-stone-500">{user.email}</p>
                  </div>
                  <Link
                    href="/profile"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-stone-700 transition hover:bg-[#fbf8f2]"
                  >
                    <UserIcon /> Hồ sơ hội viên
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-red-600 transition hover:bg-red-50"
                  >
                    <LogoutIcon /> Đăng xuất
                  </button>
                </div>
              )}
            </div>
          ) : (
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