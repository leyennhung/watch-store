import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ADMIN_NAV } from '@/config/admin-access';


export default async function AdminSectionPage({ params }: { params: Promise<{ section: string }> }) {
    const { section } = await params;
    const item = ADMIN_NAV.flatMap((g) => g.items).find((i) => i.href === `/admin/${section}`);
    if (!item) notFound();

    return (
        <div className="mx-auto max-w-xl rounded-2xl border border-dashed border-stone-300 bg-white p-12 text-center">
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#9a7b3c]">Đang phát triển</p>
            <h1 className="mt-2 font-display text-3xl text-[#0f1f3d]">{item.label}</h1>
            <p className="mt-3 text-sm text-stone-500">Mục này sẽ được xây dựng ở bước tiếp theo.</p>
            <Link href="/admin" className="mt-6 inline-block rounded bg-[#0f1f3d] px-5 py-3 text-xs font-medium text-white">← Về Tổng quan</Link>
        </div>
    );
}