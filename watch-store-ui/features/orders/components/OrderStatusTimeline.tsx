import { Check, AlertCircle, ClipboardList, History } from 'lucide-react';
import type { OrderStatus, OrderStatusHistoryResponse } from '../types/order.type';
import { ORDER_STATUS_CONFIG } from '../utils/order-status';
import { formatOrderDate } from '../utils/order-format';

type Props = {
  status: OrderStatus;
  histories: OrderStatusHistoryResponse[];
  createdAt?: string;
};

type StepKey = 'CREATED' | OrderStatus;
type Step = { key: StepKey; label: string };

const STEPS: Step[] = [
  { key: 'CREATED', label: 'Đặt hàng' },
  { key: 'CONFIRMED', label: 'Xác nhận' },
  { key: 'SHIPPING', label: 'Vận chuyển' },
  { key: 'DELIVERED', label: 'Đã giao hàng' },
  { key: 'COMPLETED', label: 'Hoàn thành' },
];

const RETURN_STEPS: Step[] = [
  { key: 'RETURNING', label: 'Đang hoàn hàng' },
  { key: 'RETURNED', label: 'Đã hoàn hàng' },
];

export default function OrderStatusTimeline({
  status, histories, createdAt,
}: Props) {
  const isCancelled = status === 'CANCELLED' || status === 'EXPIRED';
  const isReturning = status === 'RETURNING';
  const isReturned = status === 'RETURNED';
  const isReturnFlow = isReturning || isReturned;
  const isPending = status === 'PENDING_PAYMENT' || status === 'PENDING_CONFIRMATION';
  const statusLabel = ORDER_STATUS_CONFIG[status]?.label ?? status;

  // Sắp xếp lịch sử theo thời gian, không thay đổi dữ liệu gốc.
  const sortedHistories = [...histories].sort(
    (a, b) => a.createdAt.localeCompare(b.createdAt) || a.id - b.id
  );

  // Chỉ ghi nhận những trạng thái có dữ liệu thực tế từ Backend.
  const reachedStatuses = new Set<OrderStatus>([
    status, ...sortedHistories.map(h => h.newStatus),
  ]);

  // Xây dựng tiến trình riêng cho đơn hàng hoàn trả.
  const steps = isReturnFlow
    ? [
        ...STEPS.filter(step =>
          step.key !== 'COMPLETED' &&
          (step.key !== 'DELIVERED' || reachedStatuses.has('DELIVERED'))
        ),
        ...RETURN_STEPS,
      ]
    : STEPS;

  const currentIndex = steps.findIndex(step => step.key === status);

  // Lấy thời gian ghi nhận đầu tiên của từng trạng thái.
  const times: Partial<Record<StepKey, string>> = {
    CREATED: createdAt ?? sortedHistories[0]?.createdAt,
  };

  for (const history of sortedHistories) {
    times[history.newStatus] ??= history.createdAt;
  }

  const latestHistories = [...sortedHistories].reverse();

  return (
    <section className="min-w-0 overflow-hidden rounded-xl border border-gray-200 bg-white">
      {/* Tiêu đề */}
      <div className="flex items-center gap-3 border-b border-[#e9e4da] bg-[#faf8f3] px-4 py-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#eee7d8] text-[#9a7b3c]">
          <ClipboardList size={19} strokeWidth={1.8} />
        </div>
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-wider text-[#9a7b3c]">
            Theo dõi đơn hàng
          </p>
          <h2 className="mt-0.5 text-sm font-semibold text-[#0f1f3d]">
            Tiến trình đơn hàng
          </h2>
        </div>
      </div>

      <div className="p-4 sm:p-5">
        {/* Thông báo trạng thái hủy hoặc hoàn hàng */}
        {(isCancelled || isReturnFlow) && (
          <div className={`mb-4 flex items-start gap-2 rounded-lg border p-3 text-xs ${
            isCancelled
              ? 'border-red-100 bg-red-50 text-red-700'
              : isReturned
                ? 'border-emerald-100 bg-emerald-50 text-emerald-700'
                : 'border-amber-200 bg-amber-50 text-amber-700'
          }`}>
            <AlertCircle size={17} className="shrink-0" />
            <div>
              <p className="font-semibold">{statusLabel}</p>
              <p className="mt-1 leading-relaxed">
                {status === 'CANCELLED' && 'Đơn hàng đã được hủy.'}
                {status === 'EXPIRED' && 'Đơn hàng đã hết thời hạn thanh toán.'}
                {isReturning && 'Đơn hàng đang trong quá trình hoàn hàng và kiểm nhận.'}
                {isReturned && 'Cửa hàng đã hoàn tất kiểm nhận hàng hoàn.'}
              </p>
            </div>
          </div>
        )}

        {/* Tiến trình giao hàng hoặc hoàn hàng */}
        <ol className={`grid gap-4 sm:gap-3 ${
          steps.length === 6 ? 'sm:grid-cols-6' : 'sm:grid-cols-5'
        }`}>
          {steps.map((step, index) => {
            const at = times[step.key];

            const done = step.key === 'CREATED' ||
              reachedStatuses.has(step.key) ||
              (!isCancelled && !isReturnFlow &&
                currentIndex >= 0 && index <= currentIndex);

            const current = !isCancelled && (
              status === step.key || (step.key === 'CREATED' && isPending)
            );

            const circleClass = current
              ? isReturning
                ? 'bg-amber-500 text-white'
                : isReturned
                  ? 'bg-emerald-600 text-white'
                  : 'bg-[#9a7b3c] text-white'
              : done
                ? 'bg-[#0f1f3d] text-white'
                : 'bg-stone-100 text-stone-400';

            const labelClass = current
              ? 'text-[#9a7b3c]'
              : done ? 'text-[#0f1f3d]' : 'text-stone-400';

            return (
              <li key={step.key} aria-current={current ? 'step' : undefined}
                className="flex min-w-0 items-start gap-3 sm:block">
                <div className="flex items-center gap-2">
                  <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${circleClass}`}>
                    {done ? <Check size={17} strokeWidth={2} /> : index + 1}
                  </span>

                  {index < steps.length - 1 && (
                    <span className={`hidden h-0.5 flex-1 rounded-full sm:block ${
                      done ? 'bg-[#0f1f3d]' : 'bg-stone-200'
                    }`} />
                  )}
                </div>

                <div className="min-w-0 sm:mt-2">
                  <p className={`text-xs font-semibold ${labelClass}`}>
                    {step.label}
                  </p>
                  <p className="mt-1 break-words text-[11px] leading-relaxed text-stone-500">
                    {at ? formatOrderDate(at) : 'Chưa ghi nhận thời gian'}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>

        {/* Trạng thái hiện tại */}
        {!isCancelled && !isReturnFlow && (
          <div className="mt-4 rounded-lg bg-[#f6f2e9] px-3 py-2.5 text-xs text-[#9a7b3c]">
            Trạng thái hiện tại: <span className="font-semibold">{statusLabel}</span>
          </div>
        )}

        {/* Lịch sử trạng thái thực tế từ Backend */}
        {latestHistories.length > 0 && (
          <div className="mt-5 border-t border-gray-100 pt-4">
            <div className="mb-4 flex items-center gap-2">
              <History size={17} className="text-[#9a7b3c]" />
              <h3 className="text-sm font-semibold text-[#0f1f3d]">
                Lịch sử đơn hàng
              </h3>
              <span className="rounded-full bg-stone-100 px-2 py-0.5 text-[10px] font-medium text-stone-500">
                {latestHistories.length}
              </span>
            </div>

            <ol>
              {latestHistories.map((history, index) => {
                const latest = index === 0;

                return (
                  <li key={history.id} className="relative flex items-start gap-3 pb-4 last:pb-0">
                    {index < latestHistories.length - 1 && (
                      <span className="absolute left-[5px] top-3 h-full w-px bg-stone-200" />
                    )}

                    <span className={`relative z-10 mt-1 h-3 w-3 shrink-0 rounded-full ${
                      latest ? 'bg-[#9a7b3c] ring-4 ring-[#f4efe5]' : 'bg-stone-300'
                    }`} />

                    <div className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-x-4 gap-y-1">
                      <p className={`text-xs font-semibold ${
                        latest ? 'text-[#9a7b3c]' : 'text-gray-700'
                      }`}>
                        {ORDER_STATUS_CONFIG[history.newStatus]?.label ?? history.newStatus}
                      </p>
                      <p className="text-[11px] text-gray-500">
                        {formatOrderDate(history.createdAt)}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>
        )}
      </div>
    </section>
  );
}