import Link from 'next/link';
import { ImageOff, ShieldCheck } from 'lucide-react';
import type { AdminOrderDetailResponse } from '../../types/order-admin.type';
import { formatOrderPrice, formatOrderAttributes } from '../../utils/order-format';
import AdminOrderSection from './AdminOrderSection';
import AdminOrderSerials from './AdminOrderSerials';
import {canManageOrderSerials, isOrderPaymentValid,} from '../../utils/order-policy';

type Props = {
  userId: string;
  order: AdminOrderDetailResponse;
  canManage: boolean;
};

export default function AdminOrderItems({ userId, order, canManage }: Props) {
  // Kiểm tra điều kiện thanh toán để phân bổ serial.
//   const validPayment =
//     (order.paymentMethod === 'COD' && order.paymentStatus === 'UNPAID') ||
//     (order.paymentMethod === 'VNPAY' && order.paymentStatus === 'PAID');

  // Chỉ cho phép thay đổi serial khi đơn đã xác nhận và chưa tạo vận đơn.
//   const canManageSerials =
//     canManage && order.status === 'CONFIRMED' &&
//     order.shipments.length === 0 && !order.shippedAt &&
//     !order.deliveredAt && !order.completedAt && !order.cancelledAt;
     const canManageSerials = canManage && canManageOrderSerials(order);

  // Gán serial yêu cầu thanh toán hợp lệ, thu hồi không yêu cầu.
  const canAssignSerials = canManageSerials && isOrderPaymentValid(order);
  const canReleaseSerials = canManageSerials;

  return (
    <AdminOrderSection eyebrow="Danh mục sản phẩm" title={`Sản Phẩm Trong Đơn Hàng (${order.totalQuantity})`}>
      <ul className="space-y-3">
        {order.items.map(item => {
          const attributes = formatOrderAttributes(item.attributes);
          const hasWarranty = item.warrantyDuration != null && item.warrantyUnit;
          const hasDiscount = item.originalPrice > item.unitPrice;

          return (
            <li key={item.orderItemId} className="rounded-xl border border-[#ece6d9] bg-[#f6f2e9] p-4">

              {/* Thông tin sản phẩm */}
              <div className="flex flex-wrap items-start gap-4">

                {/* Hình ảnh sản phẩm */}
                <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-stone-200 bg-white sm:h-28 sm:w-28">
                  {item.imageUrl
                    ? <img src={item.imageUrl} alt={item.productName} loading="lazy" className="h-full w-full object-contain p-2" />
                    : <ImageOff size={26} className="text-stone-300" />}
                </div>

                {/* Thông tin sản phẩm tại thời điểm đặt hàng */}
                <div className="min-w-[150px] flex-1">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-[#9a7b3c]">
                    Thông tin sản phẩm
                  </p>

                  <Link href={`/products/${encodeURIComponent(item.productSlug)}`} target="_blank" rel="noopener noreferrer"
                    className="mt-1 block break-words font-display text-lg leading-snug text-[#0f1f3d] hover:text-[#9a7b3c]">
                    {item.productName}
                  </Link>

                  <dl className="mt-2 grid gap-2 text-[11px] sm:grid-cols-2">
                    <div>
                      <dt className="text-stone-400">Mã SKU</dt>
                      <dd className="break-all font-medium text-stone-700">{item.sku}</dd>
                    </div>
                    <div>
                      <dt className="text-stone-400">Số lượng</dt>
                      <dd className="font-medium text-stone-700">{item.quantity} chiếc</dd>
                    </div>
                  </dl>

                  {attributes && (
                    <p className="mt-2 break-words text-[11px] text-stone-600">{attributes}</p>
                  )}

                  {/* Chính sách bảo hành */}
                  {hasWarranty && (
                    <div className="mt-3 flex items-start gap-2 rounded-md bg-white/70 p-2.5 text-[11px] text-[#9a7b3c]">
                      <ShieldCheck size={16} className="shrink-0" />
                      <div className="min-w-0">
                        <p className="font-medium">
                          Bảo hành {item.warrantyDuration} {item.warrantyUnit === 'YEAR' ? 'năm' : 'tháng'}
                        </p>
                        {item.warrantyDescription && (
                          <p className="mt-1 whitespace-pre-wrap break-words text-stone-500">{item.warrantyDescription}</p>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Giá bán và thành tiền từ Backend */}
                <div className="w-full border-t border-[#e5dfd3] pt-3 text-right sm:w-auto sm:shrink-0 sm:border-0 sm:pt-0">
                  <p className="text-[10px] text-stone-500">Đơn giá</p>
                  <p className="mt-1 font-semibold text-[#0f1f3d]">{formatOrderPrice(item.unitPrice)}</p>

                  {hasDiscount && (
                    <p className="text-[11px] text-stone-400 line-through">{formatOrderPrice(item.originalPrice)}</p>
                  )}

                  <p className="mt-2 text-[10px] text-stone-500">Thành tiền × {item.quantity}</p>
                  <p className="mt-1 font-display text-xl text-[#0f1f3d]">{formatOrderPrice(item.subtotal)}</p>
                </div>
              </div>

              {/* Quản lý serial của từng dòng sản phẩm */}
              <AdminOrderSerials
                userId={userId} orderId={order.orderId} item={item}
                canAssign={canAssignSerials} canRelease={canReleaseSerials}
              />
            </li>
          );
        })}

        {!order.items.length && (
          <li className="py-6 text-center text-xs text-stone-400">Không có thông tin sản phẩm.</li>
        )}
      </ul>
    </AdminOrderSection>
  );
}