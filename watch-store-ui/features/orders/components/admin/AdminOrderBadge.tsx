import type { OrderStatus } from '../../types/order.type';
import type { PaymentStatus } from '@/features/payment/types/payment.type';
import { ADMIN_ORDER_STATUS, ADMIN_PAYMENT_STATUS } from '../../utils/admin-order-status';

const badge = 'inline-flex w-fit items-center rounded border px-2.5 py-1 text-[10px] font-semibold';

export function AdminOrderBadge({ status }: { status: OrderStatus }) {
  const config = ADMIN_ORDER_STATUS[status];

  return (
    <span className={`${badge} ${config?.className ?? 'border-stone-200 bg-stone-100 text-stone-600'}`}>
      {config?.label ?? status}
    </span>
  );
}

export function AdminPaymentBadge({ status }: { status: PaymentStatus }) {
  const config = ADMIN_PAYMENT_STATUS[status];

  return (
    <span className={`${badge} ${config?.className ?? 'border-stone-200 bg-stone-100 text-stone-600'}`}>
      {config?.label ?? status}
    </span>
  );
}