'use client';
import { useEffect, useState } from 'react';

export default function AdminTopbar({ onMenu }: { onMenu: () => void }) {
    const [today, setToday] = useState(''); // đặt trong effect để tránh lệch hydration
    useEffect(() => {
        setToday(new Date().toLocaleDateString('vi-VN', { weekday: 'long', day: 'numeric', month: 'numeric', year: 'numeric' }));
    }, []);

    return (
        <header className="sticky top-0 z-20 flex flex-wrap items-center gap-3 border-b border-stone-200 bg-white/90 px-4 py-3 text-xs backdrop-blur md:px-8">
            <button onClick={onMenu} aria-label="Mở menu" className="rounded border border-stone-300 px-2.5 py-1.5 lg:hidden">☰</button>

            <label className="flex min-w-[160px] flex-1 items-center gap-2 rounded-lg border border-stone-200 bg-[#f6f2e9] px-3 py-2 md:max-w-xs">
                <span className="text-stone-400">⌕</span>
                <input placeholder="Tìm kiếm" aria-label="Tìm kiếm" className="w-full bg-transparent outline-none placeholder:text-stone-400" />
            </label>

            <span className="hidden rounded-lg border border-stone-200 px-3 py-2 text-stone-600 md:inline">{today || '—'}</span>
            {/* <span className="hidden rounded-lg border border-stone-200 px-3 py-2 text-stone-600 md:inline">Tiền tệ: <b>VND (₫)</b></span> */}

            <div className="ml-auto flex items-center gap-3">
                <button aria-label="Thông báo" className="relative flex h-8 w-8 items-center justify-center rounded-full border border-stone-300">
                    🔔<span className="absolute right-0 top-0 h-2 w-2 rounded-full bg-[#9a7b3c]" />
                </button>
                {/* <button className="rounded bg-[#0f1f3d] px-4 py-2 font-medium text-white">+ Tạo đơn / Hẹn lịch salon</button> */}
                {/* TODO: thay bằng người dùng đăng nhập thật */}
                <div className="hidden items-center gap-2 sm:flex">
                    <div className="text-right leading-tight"><p className="font-semibold text-[#0f1f3d]">YenNhng</p><p className="text-[10px] text-stone-500">Quản trị viên</p></div>
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#0f1f3d] text-[11px] font-semibold text-white">YN</span>
                </div>
            </div>
        </header>
    );
}