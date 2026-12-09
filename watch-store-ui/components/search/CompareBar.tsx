import Link from 'next/link';
import type { Product } from '@/types/watch';

export default function CompareBar({ items, max, onClose }: { items: Product[]; max: number; onClose: () => void }) {
  if (!items.length) return null;
  return (
    <div className="fixed inset-x-4 bottom-4 z-40 mx-auto flex max-w-4xl flex-wrap items-center gap-4 rounded-xl border border-stone-200 bg-white px-4 py-3 shadow-2xl">
      <span className="rounded-full bg-[#9a7b3c]/15 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#9a7b3c]">
        So sánh sản phẩm · Đã chọn {items.length}/{max} mẫu
      </span>
      <p className="min-w-0 flex-1 truncate text-xs font-semibold text-[#0f1f3d]">{items.map((p) => p.name).join('  vs  ')}</p>
      <button onClick={onClose} className="text-xs text-stone-500 hover:text-stone-800">Đóng</button>
      {/* Trang /compare chưa có — xem ghi chú */}
      <Link href={`/compare?ids=${items.map((p) => p.id).join(',')}`}
        className={`rounded bg-[#0f1f3d] px-4 py-2 text-xs font-medium text-white ${items.length < 2 ? 'pointer-events-none opacity-40' : ''}`}>
        Xem so sánh chi tiết
      </Link>
    </div>
  );
}