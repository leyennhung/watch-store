'use client';

import Link from 'next/link';
import { ImageOff, ShieldCheck } from 'lucide-react';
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

  // Kiểm tra đơn hàng đã được ghi nhận giao thành công.
  const deliveryCompleted = Boolean(order.deliveredAt) ||
    ['DELIVERED', 'COMPLETED'].includes(order.status);

  return (
    <AdminOrderSection eyebrow="Sản phẩm" title="Danh Sách Sản Phẩm">
      <div className="space-y-4">
        {order.items.map(item => {
          const serials = item.serials ?? [];
          const attributes = formatOrderAttributes(item.attributes);

          // Kiểm tra chính sách bảo hành được lưu tại thời điểm đặt hàng.
          const hasWarrantyPolicy =
            typeof item.warrantyDuration === 'number' &&
            item.warrantyDuration > 0 &&
            (item.warrantyUnit === 'MONTH' || item.warrantyUnit === 'YEAR');

          // Kiểm tra số serial đã được Backend ghi nhận đầy đủ ngày bảo hành.
          const warrantyCount = new Set(
            serials.filter(serial =>
              Boolean(serial.warrantyStartDate) &&
              Boolean(serial.warrantyEndDate)
            ).map(serial => serial.serialId)
          ).size;

          // Chỉ xác nhận đầy đủ khi tất cả serial đều có thông tin bảo hành.
          const warrantyActivated = hasWarrantyPolicy &&
            item.quantity > 0 &&
            serials.length === item.quantity &&
            warrantyCount === item.quantity;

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

              {/* Thông tin giá sản phẩm tại thời điểm đặt hàng */}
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

              {/* Chính sách và trạng thái kích hoạt bảo hành */}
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

                    {warrantyActivated ? (
                      <p className="mt-2 text-[11px] font-medium text-emerald-700">
                        Đã ghi nhận bảo hành cho {warrantyCount}/{item.quantity} serial.
                      </p>
                    ) : deliveryCompleted ? (
                      <p className="mt-2 text-[11px] text-amber-700">
                        Thông tin bảo hành chưa đầy đủ ({warrantyCount}/{item.quantity} serial).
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

              {/* Quản lý serial và hiển thị ngày bảo hành từng sản phẩm */}
              <AdminOrderSerials
                userId={userId} orderId={order.orderId} item={item}
                canAssign={canAssignSerials} canRelease={canReleaseSerials}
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