import type {OrderStatus, OrderStatusHistoryResponse} from '../types/order.type';
import { ORDER_STATUS_CONFIG } from '../utils/order-status';
import { formatOrderDate } from '../utils/order-format';

type Props = {
  status: OrderStatus;
  histories: OrderStatusHistoryResponse[];
};

const STEPS: { label: string; status: OrderStatus }[] = [
  { label: 'Đặt hàng', status: 'PENDING_CONFIRMATION' },
  { label: 'Xác nhận', status: 'CONFIRMED' },
  { label: 'Giao hàng', status: 'SHIPPING' },
  { label: 'Đã giao', status: 'DELIVERED' },
  { label: 'Hoàn thành', status: 'COMPLETED' },
];

const EXCEPTION_STATUSES: OrderStatus[] = [
  'CANCELLED',
  'EXPIRED',
  'RETURNING',
  'RETURNED',
];

export default function OrderStatusTimeline({
  status,
  histories,
}: Props) {
  const isException = EXCEPTION_STATUSES.includes(status);

  const reachedStatuses = new Set<OrderStatus>([
    status,
    ...histories.map((history) => history.newStatus),
  ]);

  const currentIndex = STEPS.findIndex((step) => step.status === status);

  return (
    <section className="rounded-lg border border-gray-200 bg-white p-5">
      <h2 className="mb-6 text-base font-semibold text-gray-900">
        Tiến trình đơn hàng
      </h2>

      {/* Tiến trình thông thường */}
      {!isException ? (
        <div className="flex items-start">
          {STEPS.map((step, index) => {
            const reached =
              index === 0 ||
              reachedStatuses.has(step.status) ||
              (currentIndex >= 0 && index <= currentIndex);

            return (
              <div key={step.status} className="relative flex flex-1 flex-col items-center">
                {index > 0 && (
                  <div
                    className={`absolute right-1/2 top-4 h-0.5 w-full
                      ${reached ? 'bg-[#9a7b3c]' : 'bg-gray-200'}`}
                  />
                )}

                <div
                  className={`relative z-10 flex h-8 w-8 items-center justify-center rounded-full border text-xs font-semibold
                    ${reached
                      ? 'border-[#9a7b3c] bg-[#9a7b3c] text-white'
                      : 'border-gray-200 bg-gray-100 text-gray-400'
                    }`}
                >
                  {reached ? '✓' : index + 1}
                </div>

                <p className={`mt-3 text-center text-xs ${reached ? 'font-medium text-[#9a7b3c]' : 'text-gray-400'}`}>
                  {step.label}
                </p>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="rounded border border-gray-200 bg-gray-50 p-4 text-sm text-gray-700">
          Trạng thái hiện tại: {ORDER_STATUS_CONFIG[status].label}
        </div>
      )}

      {/* Lịch sử trạng thái thực tế từ Backend */}
      {histories.length > 0 && (
        <div className="mt-7 border-t border-gray-100 pt-5">
          <h3 className="mb-4 text-sm font-semibold text-gray-800">
            Lịch sử đơn hàng
          </h3>

          <div className="space-y-0">
            {[...histories].reverse().map((history, index, list) => (
              <div key={history.id} className="relative flex gap-4 pb-5 last:pb-0">
                {index < list.length - 1 && (
                  <div className="absolute left-[5px] top-3 h-full w-px bg-gray-200" />
                )}

                <div
                  className={`relative z-10 mt-1.5 h-3 w-3 shrink-0 rounded-full
                    ${index === 0 ? 'bg-[#9a7b3c]' : 'bg-gray-300'}`}
                />

                <div>
                  <p className="text-sm font-medium text-gray-800">
                    {ORDER_STATUS_CONFIG[history.newStatus]?.label ?? history.newStatus}
                  </p>

                  <p className="mt-1 text-xs text-gray-500">
                    {formatOrderDate(history.createdAt)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}