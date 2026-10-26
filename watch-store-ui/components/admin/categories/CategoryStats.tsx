import type { AdminCategory, Counts } from '@/lib/admin-categories';

export default function CategoryStats({ categories, counts }: { categories: AdminCategory[]; counts: Counts }) {
    const roots = categories.filter((c) => !c.parent_id).length;
    const kids = categories.length - roots;
    const visible = categories.filter((c) => c.status === 'ACTIVE').length;
    const hidden = categories.filter((c) => c.status === 'INACTIVE');
    const top = [...categories].sort((a, b) => (counts[b.id]?.total ?? 0) - (counts[a.id]?.total ?? 0))[0];

    const Card = ({ label, big, unit, foot }: { label: string; big: string; unit: string; foot: string }) => (
        <div className="rounded-xl border border-stone-200 bg-white p-4">
            <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-stone-500">{label}</p>
            <p className="mt-2 font-display text-2xl text-[#0f1f3d]">{big} <span className="font-sans text-xs font-normal text-stone-500">{unit}</span></p>
            <p className="mt-3 border-t border-stone-100 pt-2 text-[11px] text-stone-500">{foot}</p>
        </div>
    );

    return (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Card label="Tổng số danh mục" big={String(categories.length)} unit="danh mục" foot={`Phân cấp: ${roots} danh mục chính + ${kids} mục con`} />
            <Card label="Đang hiển thị trên web" big={String(visible)} unit="danh mục mở" foot={hidden.length ? `${hidden.length} danh mục đang ẩn` : 'Tình trạng: tất cả đang hiển thị'} />
            <Card label="Sản phẩm nhiều nhất" big={top?.name ?? '—'} unit="" foot={top ? `Quy mô: ${counts[top.id]?.total ?? 0} sản phẩm kinh doanh` : 'Chưa có dữ liệu'} />
            <Card label="Đang tạm ẩn" big={String(hidden.length).padStart(2, '0')} unit="danh mục" foot={hidden.length ? `Gần nhất: ${hidden[0].name}` : 'Không có danh mục bị ẩn'} />
        </div>
    );
}