import type { PaymentStatus } from '@/features/payment/types/payment.type';
import type { OrderStatus } from '../types/order.type';
import { ORDER_STATUS_CONFIG, PAYMENT_STATUS_CONFIG } from '../utils/order-status';

type BadgeProps = {
  label: string;
  className?: string;
};

// Khung badge dùng chung cho trạng thái đơn hàng và thanh toán.
function StatusBadge({ label, className }: BadgeProps) {
  return (
    <span className={`inline-flex w-fit shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] font-semibold ${
      className ?? 'border-gray-200 bg-gray-100 text-gray-600'
    }`}>
      <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 rounded-full bg-current" />
      {label}
    </span>
  );
}

// Trạng thái xử lý đơn hàng.
export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const config = ORDER_STATUS_CONFIG[status];

  return <StatusBadge label={config?.label ?? status} className={config?.className} />;
}

// Trạng thái thanh toán.
export function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  const config = PAYMENT_STATUS_CONFIG[status];

  return <StatusBadge label={config?.label ?? status} className={config?.className} />;
}