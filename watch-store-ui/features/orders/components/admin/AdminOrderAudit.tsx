import { RefreshCw, History, ArrowRight } from 'lucide-react';
import type { AdminOrderDetailResponse } from '../../types/order-admin.type';
import { formatOrderDate, parseOrderDate } from '../../utils/order-format';
import { AdminOrderBadge } from './AdminOrderBadge';
import AdminOrderSection from './AdminOrderSection';

type Props = {
  histories: AdminOrderDetailResponse['statusHistory'];
  isFetching: boolean;
  onRefresh: () => void;
};

export default function AdminOrderAudit({ histories, isFetching, onRefresh }: Props) {
  // Hiển thị lịch sử mới nhất trước.
  const rows = [...histories].sort((a, b) =>
    (parseOrderDate(b.createdAt)?.getTime() ?? 0) - (parseOrderDate(a.createdAt)?.getTime() ?? 0) || b.id - a.id,
  );

  return (
    <AdminOrderSection eyebrow="Nhật ký vận hành" title="Lịch Sử Trạng Thái Đơn Hàng"
      action={
        <button onClick={onRefresh} disabled={isFetching} className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#9a7b3c] hover:underline disabled:opacity-50">
          <RefreshCw size={13} className={isFetching ? 'animate-spin' : ''} /> Làm mới
        </button>
      }>

      {rows.length ? (
        <ol className="ml-1.5 space-y-5 border-l border-stone-200 pl-5">
          {rows.map((history, index) => (
            <li key={history.id} className="relative">
              <span className={`absolute -left-[27px] top-1 h-3 w-3 rounded-full border-2 border-white ${index === 0 ? 'bg-[#9a7b3c]' : 'bg-stone-300'}`} />

              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-semibold text-[#0f1f3d]">{history.oldStatus ? 'Cập nhật trạng thái' : 'Khởi tạo đơn hàng'}</p>
                <span className="text-[10px] text-stone-400">{formatOrderDate(history.createdAt)}</span>
              </div>

              <div className="mt-2 flex flex-wrap items-center gap-2">
                {history.oldStatus && (
                  <>
                    <AdminOrderBadge status={history.oldStatus} />
                    <ArrowRight size={13} className="text-stone-400" />
                  </>
                )}
                <AdminOrderBadge status={history.newStatus} />
              </div>
            </li>
          ))}
        </ol>
      ) : (
        <div className="py-6 text-center text-xs text-stone-400">
          <History size={28} className="mx-auto mb-2" />
          Chưa có lịch sử trạng thái.
        </div>
      )}
    </AdminOrderSection>
  );
}