import { PaymentStatus } from '@/features/payment/types/payment.type';
import type { OrderStatus} from '../types/order.type';

import {ORDER_STATUS_CONFIG, PAYMENT_STATUS_CONFIG} from '../utils/order-status';

type OrderStatusBadgeProps = {
  status: OrderStatus;
};

export function OrderStatusBadge({ status }: OrderStatusBadgeProps) {
  const config = ORDER_STATUS_CONFIG[status];
  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1
        text-xs font-medium ${config?.className ?? 'bg-gray-100 text-gray-600'}`}
    >
      {config?.label ?? status}
    </span>
  );
}

type PaymentStatusBadgeProps = {
  status: PaymentStatus;
};

export function PaymentStatusBadge({ status }: PaymentStatusBadgeProps) {
  const config = PAYMENT_STATUS_CONFIG[status];

  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1
        text-xs font-medium ${config?.className ?? 'bg-gray-100 text-gray-600'}`}>
      {config?.label ?? status}
    </span>
  );
}