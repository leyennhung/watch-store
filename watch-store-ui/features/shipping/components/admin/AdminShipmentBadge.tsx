import type { ShipmentStatus } from '../../types/shipment.type';
import { getShipmentStatusLabel, SHIPMENT_STATUS_CLASS } from '../../utils/shipment-status';

type Props = {
  status: ShipmentStatus;
};

// Hiển thị nhãn và màu sắc tương ứng với trạng thái vận đơn.
export default function AdminShipmentBadge({ status }: Props) {
  const color = SHIPMENT_STATUS_CLASS[status] ??
    'border-stone-200 bg-stone-100 text-stone-600';

  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-1 text-[10px] font-semibold ${color}`}>
      {getShipmentStatusLabel(status)}
    </span>
  );
}