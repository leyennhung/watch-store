import { Check, AlertCircle, RotateCcw, PackageCheck } from 'lucide-react';
import type { OrderStatus } from '../../types/order.type';
import type { AdminOrderDetailResponse } from '../../types/order-admin.type';
import { formatOrderDate } from '../../utils/order-format';
import { ADMIN_ORDER_STATUS } from '../../utils/admin-order-status';
import AdminOrderSection from './AdminOrderSection';

type StepKey = 'CREATED' | 'GHN_RETURNED' | OrderStatus;

type Step = {
  key: StepKey;
  title: string;
};

const NORMAL_STEPS: Step[] = [
  { key: 'CREATED', title: 'Đặt hàng' },
  { key: 'CONFIRMED', title: 'Xác nhận' },
  { key: 'SHIPPING', title: 'Vận chuyển' },
  { key: 'DELIVERED', title: 'Đã giao hàng' },
  { key: 'COMPLETED', title: 'Hoàn thành' },
];

const RETURN_STEPS: Step[] = [
  { key: 'RETURNING', title: 'Đang hoàn hàng' },
  { key: 'GHN_RETURNED', title: 'GHN đã hoàn' },
  { key: 'RETURNED', title: 'Đã kiểm nhận' },
];

const CLOSED: OrderStatus[] = ['CANCELLED', 'EXPIRED'];

export default function AdminOrderProcess({
  order,
}: {
  order: AdminOrderDetailResponse;
}) {
  const closed = CLOSED.includes(order.status);
  const isReturning = order.status === 'RETURNING';
  const isReturned = order.status === 'RETURNED';
  const isReturnFlow = isReturning || isReturned;

  // Các trạng thái thực tế đã được ghi nhận trong lịch sử.
  const reached = new Set(order.statusHistory.map(history => history.newStatus));
  reached.add(order.status);

  // Tìm vận đơn đã được GHN xác nhận hoàn hàng.
  const returnedShipment = order.shipments.find(shipment =>
    shipment.provider === 'GHN' &&
    shipment.status === 'RETURNED' &&
    Boolean(shipment.returnedAt),
  );

  const ghnReturned = Boolean(returnedShipment);

  // Chỉ giữ bước giao thành công nếu đơn thực sự đã giao trước khi hoàn.
  const deliveredBeforeReturn =
    Boolean(order.deliveredAt) || reached.has('DELIVERED');

  // Xây dựng tiến trình theo nhánh nghiệp vụ thực tế.
  const steps = isReturnFlow
    ? [
        ...NORMAL_STEPS.filter(step =>
          step.key === 'CREATED' ||
          step.key === 'CONFIRMED' ||
          step.key === 'SHIPPING' ||
          (step.key === 'DELIVERED' && deliveredBeforeReturn),
        ),
        ...RETURN_STEPS,
      ]
    : NORMAL_STEPS;

  // Thời gian ghi nhận từng bước từ Backend.
  const times: Partial<Record<StepKey, string | null>> = {
    CREATED: order.createdAt,
    CONFIRMED: order.confirmedAt,
    SHIPPING: order.shippedAt,
    DELIVERED: order.deliveredAt,
    COMPLETED: order.completedAt,
    GHN_RETURNED: returnedShipment?.returnedAt,
  };

  // GHN_RETURNED là bước hiển thị tổng hợp, không phải OrderStatus.
  const currentStep: StepKey = isReturning && ghnReturned
    ? 'GHN_RETURNED'
    : order.status;

  return (
    <AdminOrderSection eyebrow="Tiến trình vận hành" title="Tiến Trình Xử Lý Đơn Hàng">

      {/* Đơn hàng đã hủy hoặc hết hạn */}
      {closed && (
        <div className="mb-4 flex items-start gap-2 rounded-lg border border-stone-200 bg-stone-50 p-3 text-xs text-stone-600">
          <AlertCircle size={16} className="shrink-0" />
          <div>
            <p className="font-semibold">
              {ADMIN_ORDER_STATUS[order.status].label}
            </p>

            {order.cancellationReason && (
              <p className="mt-1 break-words">{order.cancellationReason}</p>
            )}
          </div>
        </div>
      )}

      {/* Thông báo tiến trình hoàn hàng */}
      {isReturning && (
        <div className={`mb-4 flex items-start gap-2 rounded-lg border p-3 text-xs ${
          ghnReturned
            ? 'border-purple-100 bg-purple-50 text-purple-700'
            : 'border-orange-100 bg-orange-50 text-orange-700'
        }`}>
          <RotateCcw size={16} className="shrink-0" />
          <div>
            <p className="font-semibold">
              {ghnReturned
                ? 'GHN đã hoàn hàng — Chờ kiểm nhận'
                : 'Đang hoàn hàng về cửa hàng'}
            </p>
            <p className="mt-1 leading-relaxed">
              {ghnReturned
                ? 'Cần kiểm nhận từng serial trước khi hoàn tất đơn hàng hoàn.'
                : 'Chờ GHN xác nhận hàng đã được hoàn về cửa hàng.'}
            </p>
          </div>
        </div>
      )}

      {/* Đơn hàng đã hoàn tất kiểm nhận */}
      {isReturned && (
        <div className="mb-4 flex items-start gap-2 rounded-lg border border-emerald-100 bg-emerald-50 p-3 text-xs text-emerald-700">
          <PackageCheck size={16} className="shrink-0" />
          <div>
            <p className="font-semibold">Đã hoàn tất kiểm nhận hàng hoàn</p>
            <p className="mt-1 leading-relaxed">
              Sản phẩm đã được xử lý theo kết quả kiểm nhận từng serial.
            </p>

            {order.paymentStatus === 'REFUND_PENDING' && (
              <p className="mt-1 text-amber-700">
                Đơn hàng vẫn đang chờ xử lý hoàn tiền.
              </p>
            )}
          </div>
        </div>
      )}

      {/* Tiến trình xử lý theo trạng thái thực tế */}
      <ol className={`grid gap-4 ${
        steps.length === 7
          ? 'sm:grid-cols-7'
          : steps.length === 6
            ? 'sm:grid-cols-6'
            : 'sm:grid-cols-5'
      }`}>
        {steps.map((step, index) => {
          // Bước GHN hoàn hàng lấy thời gian từ Shipment.
          // Các bước Order lấy timestamp hoặc lịch sử trạng thái.
          const history = order.statusHistory.find(
            history => history.newStatus === step.key,
          );

          const at = times[step.key] || history?.createdAt;

          const done = step.key === 'CREATED' ||
            (step.key === 'GHN_RETURNED'
              ? ghnReturned
              : reached.has(step.key) || Boolean(at));

          const current = !closed && currentStep === step.key;

          const nextStep = steps[index + 1];

          // Kiểm tra bước tiếp theo đã được ghi nhận hay chưa.
          const nextReached = nextStep
            ? nextStep.key === 'CREATED'
              ? true
              : nextStep.key === 'GHN_RETURNED'
                ? ghnReturned
                : reached.has(nextStep.key) || Boolean(times[nextStep.key])
            : false;

          return (
            <li key={step.key} aria-current={current ? 'step' : undefined}>
              <div className="flex items-center gap-2">
                <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
                  current
                    ? 'bg-[#9a7b3c] text-white'
                    : done
                      ? 'bg-[#0f1f3d] text-white'
                      : 'bg-stone-100 text-stone-400'
                }`}>
                  {done ? <Check size={16} /> : index + 1}
                </span>

                {nextStep && (
                  <span className={`hidden h-0.5 flex-1 sm:block ${
                    done && nextReached ? 'bg-[#0f1f3d]' : 'bg-stone-200'
                  }`} />
                )}
              </div>

              <p className={`mt-2 text-xs font-semibold ${
                done || current ? 'text-[#0f1f3d]' : 'text-stone-400'
              }`}>
                {step.title}
              </p>

              <p className="mt-1 text-[10px] leading-relaxed text-stone-500">
                {at
                  ? formatOrderDate(at)
                  : done
                    ? 'Chưa ghi nhận thời gian'
                    : 'Chưa thực hiện'}
              </p>
            </li>
          );
        })}
      </ol>

      {/* Cảnh báo thiếu dữ liệu hoàn hàng */}
      {isReturned && !ghnReturned && (
        <p className="mt-4 rounded-md bg-amber-50 p-3 text-xs text-amber-700">
          Đơn hàng đã kiểm nhận nhưng thiếu thông tin GHN hoàn hàng.
          Cần kiểm tra dữ liệu vận đơn.
        </p>
      )}

      {/* Đơn hàng đang chờ thanh toán hoặc xác nhận */}
      {!closed && ['PENDING_PAYMENT', 'PENDING_CONFIRMATION'].includes(order.status) && (
        <p className="mt-4 rounded-lg bg-[#f6f2e9] px-3 py-2.5 text-xs text-[#9a7b3c]">
          Trạng thái hiện tại: <b>{ADMIN_ORDER_STATUS[order.status].label}</b>
        </p>
      )}
    </AdminOrderSection>
  );
}