
'use client';

import Link from 'next/link';
import { ArrowUpRight, Store, X } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { useState } from 'react';

import type { AdminNavGroup } from '@/config/admin-access';

type Props = {
  open: boolean;
  onClose: () => void;
  nav: AdminNavGroup[];
};

export default function AdminSidebar({
  open,
  onClose,
  nav,
}: Props) {
  const pathname = usePathname();
  const [online, setOnline] = useState(true);

  return (
    <>
      {/* Overlay mobile */}
      {open && (
        <div
          className="fixed inset-x-0 bottom-0 top-[var(--site-header-height,4rem)] z-20 bg-black/40 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        id="admin-sidebar"
        className={`fixed left-0 top-[var(--site-header-height,4rem)] z-[25] flex h-[calc(100dvh-var(--site-header-height,4rem))] w-64 shrink-0 flex-col self-start bg-[#0b1730] text-white transition-transform lg:visible lg:sticky lg:z-auto lg:translate-x-0 ${
          open ? 'translate-x-0' : 'invisible -translate-x-full'
        }`}
      >
        <div className="flex shrink-0 items-center justify-between px-4 pt-3 lg:hidden">
          <span className="text-xs font-semibold">Menu quản trị</span>
          <button type="button" onClick={onClose} aria-label="Đóng menu quản trị"
            className="grid size-8 place-items-center rounded-lg hover:bg-white/10">
            <X size={18} aria-hidden="true" />
          </button>
        </div>
        {/* Trạng thái */}
        <div className="mx-4 mt-4 flex items-center justify-between rounded-lg bg-white/5 px-3 py-2 text-[11px]">
          <span className="text-white/60">Trạng thái</span>

          <button
            type="button"
            onClick={() => setOnline((previous) => !previous)}
            aria-pressed={online}
            className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
              online
                ? 'bg-emerald-500/20 text-emerald-300'
                : 'bg-white/10 text-white/50'
            }`}
          >
            ● {online ? 'Trực tuyến' : 'Ngoại tuyến'}
          </button>
        </div>

        {/* Menu */}
        <nav
          className="mt-4 min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain px-3 pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          aria-label="Điều hướng quản trị"
        >
          {nav.map((group, index) => (
            <div key={group.group ?? index}>
              {group.group && (
                <p className="mb-2 px-3 text-[9px] font-semibold uppercase tracking-[0.2em] text-white/35">
                  {group.group}
                </p>
              )}

              <ul className="space-y-1">
                {group.items.map((item) => {
                  const active =
                    pathname === item.href ||
                    pathname.startsWith(`${item.href}/`);

                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={onClose}
                        aria-current={active ? 'page' : undefined}
                        className={`block rounded-lg px-3 py-2.5 text-xs ${
                          active
                            ? 'bg-white/10 font-semibold text-[#e6c980]'
                            : 'text-white/70 hover:bg-white/5 hover:text-white'
                        }`}
                      >
                        {item.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        <div className="shrink-0 border-t border-white/10 px-3 py-3">
          <Link
            href="/"
            onClick={onClose}
            className="group flex items-center gap-3 rounded-lg px-3 py-2.5 text-xs font-semibold text-white/80 transition hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-[#e6c980]"
          >
            <Store size={16} aria-hidden="true" className="shrink-0 text-[#e6c980]" />
            <span className="flex-1">Về trang cửa hàng</span>
            <ArrowUpRight size={14} aria-hidden="true" className="text-white/50 group-hover:text-[#e6c980]" />
          </Link>
        </div>
      </aside>
    </>
  );
}
