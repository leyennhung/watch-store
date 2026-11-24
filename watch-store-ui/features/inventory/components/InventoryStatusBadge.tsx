import type { InventoryStockStatus } from '@/features/inventory/types/inventory-admin.type';

const STATUS = {
  OK: {
    label: 'Ổn định',
    className: 'bg-emerald-50 text-emerald-700',
  },
  LOW: {
    label: 'Sắp hết',
    className: 'bg-amber-50 text-amber-700',
  },
  OUT: {
    label: 'Hết hàng',
    className: 'bg-red-50 text-red-700',
  },
} satisfies Record<
  InventoryStockStatus,
  { label: string; className: string }
>;

export default function InventoryStatusBadge({
  status,
}: {
  status: InventoryStockStatus;
}) {
  const info = STATUS[status];

  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-md px-2.5 py-1.5 text-[10px] font-semibold ${info.className}`}
    >
      {info.label}
    </span>
  );
}