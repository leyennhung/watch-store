import { Check, AlertCircle } from 'lucide-react';
import type { OrderStatus } from '../../types/order.type';
import type { AdminOrderDetailResponse } from '../../types/order-admin.type';
import { formatOrderDate } from '../../utils/order-format';
import { ADMIN_ORDER_STATUS } from '../../utils/admin-order-status';
import AdminOrderSection from './AdminOrderSection';

const STEPS: { key: 'CREATED' | OrderStatus; title: string }[] = [
  { key: 'CREATED', title: 'Đặt hàng' },
  { key: 'CONFIRMED', title: 'Xác nhận' },
  { key: 'SHIPPING', title: 'Vận chuyển' },
  { key: 'DELIVERED', title: 'Đã giao hàng' },
  { key: 'COMPLETED', title: 'Hoàn thành' },
];

const CLOSED: OrderStatus[] = ['CANCELLED', 'EXPIRED', 'RETURNING', 'RETURNED'];

export default function AdminOrderProcess({ order }: { order: AdminOrderDetailResponse }) {
  const closed = CLOSED.includes(order.status);

  // Các trạng thái đã thực sự được ghi nhận trong lịch sử.
  const reached = new Set(order.statusHistory.map(h => h.newStatus));
  reached.add(order.status);

  const times: Partial<Record<OrderStatus | 'CREATED', string | null>> = {
    CREATED: order.createdAt,
    CONFIRMED: order.confirmedAt,
    SHIPPING: order.shippedAt,
    DELIVERED: order.deliveredAt,
    COMPLETED: order.completedAt,
  };

  return (
    <AdminOrderSection eyebrow="Tiến trình vận hành" title="Tiến Trình Xử Lý Đơn Hàng">
      {closed && (
        <div className="mb-4 flex items-start gap-2 rounded-lg border border-stone-200 bg-stone-50 p-3 text-xs text-stone-600">
          <AlertCircle size={16} className="shrink-0" />
          <div>
            <p className="font-semibold">{ADMIN_ORDER_STATUS[order.status].label}</p>
            {order.cancellationReason && <p className="mt-1 break-words">{order.cancellationReason}</p>}
          </div>
        </div>
      )}

      <ol className="grid gap-4 sm:grid-cols-5">
        {STEPS.map((step, i) => {
          const history = step.key === 'CREATED' ? undefined : order.statusHistory.find(h => h.newStatus === step.key);
          const at = times[step.key] || history?.createdAt;
          const done = step.key === 'CREATED' || reached.has(step.key) || Boolean(at);
          const current = !closed && order.status === step.key;

          return (
            <li key={step.key} aria-current={current ? 'step' : undefined}>
              <div className="flex items-center gap-2">
                <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${current ? 'bg-[#9a7b3c] text-white' : done ? 'bg-[#0f1f3d] text-white' : 'bg-stone-100 text-stone-400'}`}>
                  {done ? <Check size={16} /> : i + 1}
                </span>
                {i < STEPS.length - 1 && <span className={`hidden h-0.5 flex-1 sm:block ${done ? 'bg-[#0f1f3d]' : 'bg-stone-200'}`} />}
              </div>

              <p className={`mt-2 text-xs font-semibold ${done ? 'text-[#0f1f3d]' : 'text-stone-400'}`}>{step.title}</p>
              <p className="mt-1 text-[10px] leading-relaxed text-stone-500">{at ? formatOrderDate(at) : 'Chưa ghi nhận thời gian'}</p>
            </li>
          );
        })}
      </ol>

      {!closed && ['PENDING_PAYMENT', 'PENDING_CONFIRMATION'].includes(order.status) && (
        <p className="mt-4 rounded-lg bg-[#f6f2e9] px-3 py-2.5 text-xs text-[#9a7b3c]">
          Trạng thái hiện tại: <b>{ADMIN_ORDER_STATUS[order.status].label}</b>
        </p>
      )}
    </AdminOrderSection>
  );
}