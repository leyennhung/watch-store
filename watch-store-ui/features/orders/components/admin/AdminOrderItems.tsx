'use client';

import Link from 'next/link';
import { ImageOff, ShieldCheck, PackageCheck } from 'lucide-react';
import type { AdminOrderDetailResponse } from '../../types/order-admin.type';
import { formatOrderPrice, formatOrderAttributes } from '../../utils/order-format';
import { canManageOrderSerials, isOrderPaymentValid } from '../../utils/order-policy';
import AdminOrderSection from './AdminOrderSection';
import AdminOrderSerials from './AdminOrderSerials';

type Props = {
  userId: string;
  order: AdminOrderDetailResponse;
  canManage: boolean;
};

export default function AdminOrderItems({ userId, order, canManage }: Props) {
  // Kiểm tra quyền phân bổ và thu hồi serial trước khi bàn giao.
  const canManageSerials = canManage && canManageOrderSerials(order);
  const canAssignSerials = canManageSerials && isOrderPaymentValid(order);
  const canReleaseSerials = canManageSerials;

  // Kiểm tra trạng thái giao hàng và hoàn hàng.
  const deliveryCompleted = Boolean(order.deliveredAt) ||
    ['DELIVERED', 'COMPLETED'].includes(order.status);

  const isReturning = order.status === 'RETURNING';
  const isReturned = order.status === 'RETURNED';
  const isReturnFlow = isReturning || isReturned;

  return (
    <AdminOrderSection eyebrow="Sản phẩm" title="Danh Sách Sản Phẩm">
      <div className="space-y-4">
        {order.items.map(item => {
          const serials = item.serials ?? [];
          const attributes = formatOrderAttributes(item.attributes);

          // Kiểm tra chính sách bảo hành tại thời điểm đặt hàng.
          const hasWarrantyPolicy =
            typeof item.warrantyDuration === 'number' &&
            item.warrantyDuration > 0 &&
            (item.warrantyUnit === 'MONTH' || item.warrantyUnit === 'YEAR');

          // Đếm số serial đã từng được ghi nhận bảo hành.
          const warrantyCount = new Set(
            serials.filter(serial =>
              serial.warrantyStartDate && serial.warrantyEndDate,
            ).map(serial => serial.serialId),
          ).size;

          // Đếm số serial đã thu hồi bảo hành.
          const revokedCount = new Set(
            serials.filter(serial => serial.warrantyRevokedAt)
              .map(serial => serial.serialId),
          ).size;

          // Kiểm tra thông tin bảo hành chưa bị thu hồi.
          const recordedWarrantyCount = new Set(
            serials.filter(serial =>
              serial.warrantyStartDate &&
              serial.warrantyEndDate &&
              !serial.warrantyRevokedAt,
            ).map(serial => serial.serialId),
          ).size;

          const warrantyRecorded = hasWarrantyPolicy &&
            item.quantity > 0 &&
            serials.length === item.quantity &&
            recordedWarrantyCount === item.quantity;

          // Thống kê kết quả kiểm nhận theo lịch sử của đơn hàng.
          const restockCount = new Set(
            serials.filter(serial => serial.returnDisposition === 'RESTOCK')
              .map(serial => serial.serialId),
          ).size;

          const damagedCount = new Set(
            serials.filter(serial => serial.returnDisposition === 'DAMAGED')
              .map(serial => serial.serialId),
          ).size;

          const repairCount = new Set(
            serials.filter(serial => serial.returnDisposition === 'REPAIR')
              .map(serial => serial.serialId),
          ).size;

          const inspectedCount = new Set(
            serials.filter(serial =>
              serial.returnDisposition === 'RESTOCK' ||
              serial.returnDisposition === 'DAMAGED' ||
              serial.returnDisposition === 'REPAIR',
            ).map(serial => serial.serialId),
          ).size;

          const inspectionComplete = item.quantity > 0 &&
            serials.length === item.quantity &&
            inspectedCount === item.quantity;

          return (
            <div key={item.orderItemId} className="rounded-lg border border-stone-200 p-4">

              {/* Thông tin sản phẩm */}
              <div className="flex items-start gap-3">
                <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-stone-100 bg-[#faf8f3]">
                  {item.imageUrl ? (
                    <img src={item.imageUrl} alt={item.productName}
                      className="h-full w-full object-contain" />
                  ) : (
                    <ImageOff size={24} className="text-stone-300" />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <Link href={`/products/${item.productSlug}`}
                    className="text-sm font-semibold text-[#0f1f3d] hover:text-[#9a7b3c]">
                    {item.productName}
                  </Link>

                  <p className="mt-1 text-[11px] text-stone-500">
                    SKU: {item.sku}
                  </p>

                  {attributes && (
                    <p className="mt-1 text-[11px] text-stone-500">
                      {attributes}
                    </p>
                  )}

                  <p className="mt-1 text-xs text-stone-600">
                    Số lượng: <b>{item.quantity}</b>
                  </p>
                </div>
              </div>

              {/* Giá sản phẩm tại thời điểm đặt hàng */}
              <div className="mt-3 grid grid-cols-2 gap-3 rounded-md bg-stone-50 p-3">
                <div>
                  <p className="text-[10px] text-stone-500">Đơn giá</p>
                  <p className="mt-1 text-xs font-semibold text-[#0f1f3d]">
                    {formatOrderPrice(item.unitPrice)}
                  </p>

                  {item.originalPrice > item.unitPrice && (
                    <p className="text-[10px] text-stone-400 line-through">
                      {formatOrderPrice(item.originalPrice)}
                    </p>
                  )}
                </div>

                <div className="text-right">
                  <p className="text-[10px] text-stone-500">Thành tiền</p>
                  <p className="mt-1 text-xs font-semibold text-[#9a7b3c]">
                    {formatOrderPrice(item.subtotal)}
                  </p>
                </div>
              </div>

              {/* Chính sách và lịch sử bảo hành */}
              <div className="mt-3 rounded-md bg-[#f6f2e9] p-3">
                <div className="flex items-center gap-2">
                  <ShieldCheck size={16} className="shrink-0 text-[#9a7b3c]" />
                  <p className="text-xs font-semibold text-[#0f1f3d]">
                    Chính sách bảo hành
                  </p>
                </div>

                {hasWarrantyPolicy ? (
                  <>
                    <p className="mt-1 text-xs text-stone-600">
                      Thời hạn: {item.warrantyDuration}{' '}
                      {item.warrantyUnit === 'YEAR' ? 'năm' : 'tháng'}
                    </p>

                    {item.warrantyDescription && (
                      <p className="mt-1 whitespace-pre-line break-words text-[11px] text-stone-500">
                        {item.warrantyDescription}
                      </p>
                    )}

                    {/* Ưu tiên trạng thái thu hồi thay vì ngày bảo hành cũ */}
                    {isReturned ? (
                      warrantyCount === 0 && revokedCount === 0 && !deliveryCompleted ? (
                        <p className="mt-2 text-[11px] text-stone-500">
                          Hàng đã hoàn trước khi kích hoạt bảo hành.
                        </p>
                      ) : recordedWarrantyCount > 0 || revokedCount === 0 ? (
                        <p className="mt-2 text-[11px] font-medium text-amber-700">
                          Cần kiểm tra dữ liệu thu hồi bảo hành của đơn hàng.
                        </p>
                      ) : (
                        <p className="mt-2 text-[11px] font-medium text-red-700">
                          Đã thu hồi bảo hành cho {revokedCount}/{item.quantity} serial.
                        </p>
                      )
                    ) : revokedCount > 0 ? (
                      <p className="mt-2 text-[11px] font-medium text-red-700">
                        Đã thu hồi bảo hành cho {revokedCount}/{item.quantity} serial.
                      </p>
                    ) : isReturning ? (
                      <p className="mt-2 text-[11px] text-orange-700">
                        {warrantyCount > 0
                          ? 'Đã ghi nhận bảo hành trước đó. Đang chờ xử lý hàng hoàn.'
                          : 'Chưa kích hoạt bảo hành. Đơn hàng đang hoàn về.'}
                      </p>
                    ) : warrantyRecorded ? (
                      <p className="mt-2 text-[11px] font-medium text-emerald-700">
                        Đã ghi nhận bảo hành cho {recordedWarrantyCount}/{item.quantity} serial.
                      </p>
                    ) : deliveryCompleted ? (
                      <p className="mt-2 text-[11px] text-amber-700">
                        Thông tin bảo hành chưa đầy đủ ({recordedWarrantyCount}/{item.quantity} serial).
                      </p>
                    ) : (
                      <p className="mt-2 text-[11px] text-stone-500">
                        Chưa kích hoạt bảo hành.
                      </p>
                    )}
                  </>
                ) : (
                  <p className="mt-1 text-xs text-stone-500">
                    Không áp dụng bảo hành.
                  </p>
                )}
              </div>

              {/* Tổng hợp kết quả kiểm nhận hàng hoàn */}
              {isReturnFlow && (
                <div className="mt-3 rounded-lg border border-stone-200 p-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <PackageCheck size={16} className="shrink-0 text-[#9a7b3c]" />
                      <p className="text-xs font-semibold text-[#0f1f3d]">
                        Kết quả kiểm nhận
                      </p>
                    </div>

                    <span className="text-[11px] font-medium text-stone-500">
                      {inspectedCount}/{item.quantity}
                    </span>
                  </div>

                  <div className="mt-3 grid grid-cols-3 gap-2">
                    <div className="rounded-md bg-emerald-50 p-2.5 text-center">
                      <p className="text-lg font-semibold text-emerald-700">{restockCount}</p>
                      <p className="text-[10px] text-emerald-700">Nhập kho</p>
                    </div>
                    <div className="rounded-md bg-red-50 p-2.5 text-center">
                      <p className="text-lg font-semibold text-red-700">{damagedCount}</p>
                      <p className="text-[10px] text-red-700">Hư hỏng</p>
                    </div>
                    <div className="rounded-md bg-amber-50 p-2.5 text-center">
                      <p className="text-lg font-semibold text-amber-700">{repairCount}</p>
                      <p className="text-[10px] text-amber-700">Sửa chữa</p>
                    </div>
                  </div>

                  <p className={`mt-2 text-[11px] ${
                    isReturned && inspectionComplete
                      ? 'text-emerald-700'
                      : 'text-amber-700'
                  }`}>
                    {isReturned
                      ? inspectionComplete
                        ? 'Đã hoàn tất kiểm nhận sản phẩm.'
                        : 'Dữ liệu kiểm nhận chưa đầy đủ.'
                      : 'Đang chờ hoàn tất kiểm nhận hàng hoàn.'}
                  </p>
                </div>
              )}

              {/* Danh sách serial và lịch sử bảo hành */}
              <AdminOrderSerials
                key={`${order.orderId}:${item.orderItemId}`}
                userId={userId}
                orderId={order.orderId}
                orderStatus={order.status}
                item={item}
                canAssign={canAssignSerials}
                canRelease={canReleaseSerials}
              />
            </div>
          );
        })}

        {order.items.length === 0 && (
          <p className="py-5 text-center text-xs text-stone-500">
            Không có sản phẩm trong đơn hàng.
          </p>
        )}
      </div>
    </AdminOrderSection>
  );
}