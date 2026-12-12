
'use client';

import Link from 'next/link';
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

  // Trang đầu tiên mà user có quyền truy cập.
  const homeHref = nav[0]?.items[0]?.href ?? '/unauthorized';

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
        className={`fixed left-0 top-[var(--site-header-height,4rem)] z-[25] flex h-[calc(100dvh-var(--site-header-height,4rem))] w-64 shrink-0 flex-col self-start bg-[#0b1730] text-white transition-transform lg:sticky lg:z-auto lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Logo */}
        <Link
          href={homeHref}
          onClick={onClose}
          className="block px-6 pb-4 pt-6 leading-none"
        >
          <span className="mt-1 block text-[8px] tracking-[0.25em] text-white/50">
            GENEVE • HAUTE HORLOGERIE
          </span>
        </Link>

        {/* Trạng thái */}
        <div className="mx-4 flex items-center justify-between rounded-lg bg-white/5 px-3 py-2 text-[11px]">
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

        {/* Footer */}
        <div className="m-4 rounded-lg bg-white/5 p-3 text-[10px]">
          <p className="font-semibold uppercase tracking-wider text-[#e6c980]">
            Calibre 3200 Master
          </p>

          <p className="text-white/50">
            Geneva Vault Node #01
          </p>
        </div>
      </aside>
    </>
  );
}
