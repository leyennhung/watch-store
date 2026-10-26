'use client';
import { useState } from 'react';
import type { ImageInput } from '@/lib/admin-products';

type Props = { images: ImageInput[]; onChange: (i: ImageInput[]) => void; error?: string };

export default function ImageGalleryEditor({ images, onChange, error }: Props) {
    const [url, setUrl] = useState('');
    const [msg, setMsg] = useState('');

    function add() {
        const u = url.trim();
        if (!/^(https?:\/\/|\/)\S+$/.test(u)) return setMsg('Đường dẫn ảnh phải bắt đầu bằng http(s):// hoặc /');
        if (images.some((i) => i.url === u)) return setMsg('Ảnh này đã có trong thư viện.');
        setMsg(''); setUrl('');
        onChange([...images, { url: u, type: images.some((i) => i.type === 'MAIN') ? 'DETAIL' : 'MAIN' }]);
    }
    const setMain = (idx: number) => {
        const next = images.map((im, i) => ({ ...im, type: (i === idx ? 'MAIN' : 'DETAIL') as ImageInput['type'] }));
        onChange([next[idx], ...next.filter((_, i) => i !== idx)]);
    };
    const remove = (idx: number) => {
        const next = images.filter((_, i) => i !== idx);
        if (next.length && !next.some((i) => i.type === 'MAIN')) next[0] = { ...next[0], type: 'MAIN' };
        onChange(next);
    };

    return (
        <div>
            <div className="flex gap-2">
                <input value={url} onChange={(e) => setUrl(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); add(); } }}
                    placeholder="Dán đường dẫn ảnh (https://… hoặc /images/…)" aria-label="Đường dẫn ảnh" className="min-w-0 flex-1 rounded bg-[#f6f2e9] px-3 py-2.5 text-xs outline-none focus:ring-1 focus:ring-[#9a7b3c]" />
                <button type="button" onClick={add} className="rounded bg-[#0f1f3d] px-4 text-xs font-semibold text-white">Thêm ảnh</button>
            </div>
            {msg && <p role="alert" className="mt-1 text-[11px] text-red-600">{msg}</p>}

            {images.length === 0 ? (
                <p className="mt-4 rounded-lg border border-dashed border-stone-300 p-8 text-center text-xs text-stone-500">Chưa có ảnh. Thêm ít nhất 1 ảnh để hiển thị trên website.</p>
            ) : (
                <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {images.map((im, idx) => (
                        <li key={im.url} className="overflow-hidden rounded-lg border border-stone-200">
                            <div className="relative aspect-square bg-stone-100">
                                <img src={im.url} alt={`Ảnh ${idx + 1}`} className="h-full w-full object-cover" />
                                {im.type === 'MAIN' && <span className="absolute left-2 top-2 rounded bg-[#e6b457] px-2 py-0.5 text-[9px] font-semibold uppercase text-[#0f1f3d]">Ảnh chính</span>}
                            </div>
                            <div className="flex gap-1 p-2 text-[10px] font-semibold">
                                {im.type !== 'MAIN' && <button type="button" onClick={() => setMain(idx)} className="flex-1 rounded border border-stone-300 py-1.5 hover:bg-stone-50">Đặt làm ảnh chính</button>}
                                <button type="button" onClick={() => remove(idx)} className="flex-1 rounded border border-red-200 py-1.5 text-red-600 hover:bg-red-50">Xóa</button>
                            </div>
                        </li>
                    ))}
                </ul>
            )}
            <p className="mt-3 text-[11px] text-stone-400">Hiện hỗ trợ thêm ảnh bằng đường dẫn. Tải ảnh trực tiếp lên cần một nơi lưu trữ (thư mục public, Cloudinary, S3…).</p>
            {error && <p role="alert" className="mt-2 text-[11px] text-red-600">{error}</p>}
        </div>
    );
}