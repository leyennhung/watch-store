import type { Product } from '@/types/watch';
import { availableQty } from '@/lib/format';

export const LOW = 5;

export default function ProductStats({ products }: { products: Product[] }) {
    const active = products.filter((p) => p.status === 'ACTIVE').length;
    const hidden = products.filter((p) => p.status === 'INACTIVE' || p.status === 'DRAFT').length;
    const low = products.filter((p) => { const a = availableQty(p); return a > 0 && a <= LOW; }).length;
    const out = products.filter((p) => p.status === 'OUT_OF_STOCK' || availableQty(p) <= 0).length;
    const pad = (n: number) => String(n).padStart(2, '0');

    const Card = ({ label, value, unit, foot, tone = 'text-[#0f1f3d]' }: { label: string; value: string; unit: string; foot: string; tone?: string }) => (
        <div className="rounded-xl border border-stone-200 bg-white p-4">
            <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-stone-500">{label}</p>
            <p className={`mt-2 font-display text-3xl ${tone}`}>{value} <span className="font-sans text-xs font-normal text-stone-500">{unit}</span></p>
            <p className="mt-3 border-t border-stone-100 pt-2 text-[11px] text-stone-500">{foot}</p>
        </div>
    );

    return (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Card label="Tổng số sản phẩm" value={String(products.length)} unit="mẫu" foot={`${products.length - hidden} đang hiển thị · ${hidden} tạm ẩn / nháp`} />
            <Card label="Đang kinh doanh" value={pad(active)} unit="mẫu đang bán" foot="Trạng thái “Đang bán” trên website" />
            <Card label="Cảnh báo sắp hết hàng" value={pad(low)} unit="mẫu tồn kho thấp" foot={`Số lượng khả dụng từ 1 đến ${LOW} chiếc`} tone="text-amber-600" />
            <Card label="Hết hàng" value={pad(out)} unit="mẫu tạm ngưng bán" foot="Cần bổ sung hàng hoặc ẩn khỏi website" tone="text-red-600" />
        </div>
    );
}