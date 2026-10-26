'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { ADMIN_NAV } from './nav';

export default function AdminSidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
    const pathname = usePathname();
    const [online, setOnline] = useState(true);

    return (
        <>
            {open && <div className="fixed inset-0 z-30 bg-black/40 lg:hidden" onClick={onClose} aria-hidden />}
            <aside className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-[#0b1730] text-white transition-transform lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`}>
                <Link href="/admin" onClick={onClose} className="block px-6 pb-4 pt-6 leading-none">
                    <span className="block font-display text-xl tracking-[0.3em]">HORLOGE</span>
                    <span className="mt-1 block text-[8px] tracking-[0.25em] text-white/50">GENEVE • HAUTE HORLOGERIE</span>
                </Link>

                <div className="mx-4 flex items-center justify-between rounded-lg bg-white/5 px-3 py-2 text-[11px]">
                    <span className="text-white/60">Trạng thái</span>
                    <button onClick={() => setOnline(!online)} aria-pressed={online}
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${online ? 'bg-emerald-500/20 text-emerald-300' : 'bg-white/10 text-white/50'}`}>
                        ● {online ? 'Trực tuyến' : 'Ngoại tuyến'}
                    </button>
                </div>

                <nav className="mt-4 flex-1 space-y-5 overflow-y-auto px-3 pb-4" aria-label="Điều hướng quản trị">
                    {ADMIN_NAV.map((g, i) => (
                        <div key={i}>
                            {g.group && <p className="mb-2 px-3 text-[9px] font-semibold uppercase tracking-[0.2em] text-white/35">{g.group}</p>}
                            <ul className="space-y-1">
                                {g.items.map((it) => {
                                    const active = it.href === '/admin' ? pathname === '/admin' : pathname.startsWith(it.href);
                                    return (
                                        <li key={it.href}>
                                            <Link href={it.href} onClick={onClose} aria-current={active ? 'page' : undefined}
                                                className={`block rounded-lg px-3 py-2.5 text-xs ${active ? 'bg-white/10 font-semibold text-[#e6c980]' : 'text-white/70 hover:bg-white/5 hover:text-white'}`}>
                                                {it.label}
                                            </Link>
                                        </li>
                                    );
                                })}
                            </ul>
                        </div>
                    ))}
                </nav>

                <div className="m-4 rounded-lg bg-white/5 p-3 text-[10px]">
                    <p className="font-semibold uppercase tracking-wider text-[#e6c980]">Calibre 3200 Master</p>
                    <p className="text-white/50">Geneva Vault Node #01</p>
                </div>
            </aside>
        </>
    );
}