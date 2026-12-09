'use client';

import Link from 'next/link';
import type { ReactNode } from 'react';
import {
  ArrowLeft, ClipboardList, CalendarDays, MapPin, PackageX, RotateCcw,
  UserRound, Phone, Mail, Wallet, CreditCard, Truck,
  Package, ShoppingBag, MessageSquare, Clock,
  AlertCircle, ReceiptText, type LucideIcon, RefreshCw, PackageCheck, CheckCircle2,
} from 'lucide-react';
import { SHIPMENT_STATUS_LABEL } from '@/features/shipping/utils/shipment-status';
import OrderActions from './OrderActions';
import { useCustomerOrderReturnDetails } from '../hooks/useOrderReturnRequest';
import { getReturnProgress, returnRequestStatusClasses } from '../utils/order-return-status';
import OrderStatusTimeline from './OrderStatusTimeline';
import OrderItemList from './OrderItemList';
import { OrderStatusBadge, PaymentStatusBadge } from './OrderStatusBadge';
import { OrderLoading, OrderError } from './OrderState';
import { useOrderDetail } from '../hooks/useOrderDetail';
import { formatOrderDate, formatOrderPrice } from '../utils/order-format';
import { PAYMENT_METHOD_LABEL } from '../utils/order-status';

type Props = {
  userId: string;
  orderId: string;
};

type SectionCardProps = {
  icon: LucideIcon;
  title: string;
  description?: string;
  children: ReactNode;
};

type InfoRowProps = {
  icon?: LucideIcon;
  label: string;
  children: ReactNode;
};

// Khung hiển thị chung cho các nhóm thông tin.
function SectionCard({ icon: Icon, title, description, children }: SectionCardProps) {
  return (
    <section className="min-w-0 overflow-hidden rounded-xl border border-gray-200 bg-white">
      <div className="flex items-center gap-3 border-b border-[#e9e4da] bg-[#faf8f3] px-4 py-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#eee7d8] text-[#9a7b3c]">
          <Icon size={19} strokeWidth={1.8} />
        </div>

        <div className="min-w-0">
          <h2 className="text-sm font-semibold text-[#0f1f3d]">{title}</h2>
          {description && <p className="mt-0.5 text-xs text-gray-500">{description}</p>}
        </div>
      </div>

      <div className="p-4">{children}</div>
    </section>
  );
}

// Hiển thị thông tin có nhãn và icon.
function InfoRow({ icon: Icon, label, children }: InfoRowProps) {
  return (
    <div className="flex items-start gap-2.5">
      {Icon && <Icon size={16} strokeWidth={1.8} className="mt-0.5 shrink-0 text-[#9a7b3c]" />}
      <div className="min-w-0 flex-1">
        <p className="text-xs text-gray-500">{label}</p>
        <div className="mt-0.5 break-words text-sm font-medium leading-relaxed text-gray-800">
          {children}
        </div>
      </div>
    </div>
  );
}

// Hiển thị từng dòng chi phí.
function PriceRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 text-sm">
      <span className="text-gray-500">{label}</span>
      <span className="text-right font-medium text-gray-800">{children}</span>
    </div>
  );
}

export default function OrderDetailView({ userId, orderId }: Props) {
  const { data: order, isLoading, isFetching, isError, refetch } = useOrderDetail(userId, orderId);
  const canShowReturnProgress = order?.status === 'DELIVERED'
    || order?.status === 'COMPLETED' || order?.status === 'RETURNING';
  const returnRequest = useCustomerOrderReturnDetails(userId, orderId, canShowReturnProgress);
  const returnStatus = returnRequest.data?.status;
  const activeReturnStatus = canShowReturnProgress &&
    (returnStatus === 'REQUESTED' || returnStatus === 'APPROVED')
    ? returnStatus : null;

  if (isLoading) return <OrderLoading />;

  if (isError || !order) {
    return (
      <div className="space-y-4">
        <Link href="/orders" className="inline-flex items-center gap-2 text-sm font-medium text-[#9a7b3c] hover:underline">
          <ArrowLeft size={16} /> Quay lại đơn hàng của tôi
        </Link>
        <OrderError onRetry={() => void refetch()} />
      </div>
    );
  }

  // Kiểm tra khả năng tiếp tục thanh toán VNPay.
  const canContinuePayment =
    order.paymentMethod === 'VNPAY' &&
    order.status === 'PENDING_PAYMENT' &&
    order.paymentStatus === 'PENDING';

  // Kiểm tra trạng thái xử lý hàng hoàn.
    const isReturning = order.status === 'RETURNING';
    const isReturned = order.status === 'RETURNED';

    // GHN đã hoàn hàng nhưng cửa hàng chưa hoàn tất kiểm nhận.
    const shipmentReturned = order.shipments.some(shipment =>
      shipment.provider === 'GHN' &&
      shipment.status === 'RETURNED' &&
      Boolean(shipment.returnedAt)
    );

    const waitingReturnInspection = isReturning && shipmentReturned;

  return (
    <section className="min-w-0 space-y-4">

      {/* Điều hướng */}
      <Link href="/orders" className="inline-flex items-center gap-2 text-sm font-medium text-[#9a7b3c] transition-colors hover:text-[#826731] hover:underline">
        <ArrowLeft size={16} /> Quay lại đơn hàng của tôi
      </Link>

      {/* Thông tin chung của đơn hàng */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 p-4 sm:p-5">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#f4efe5] text-[#9a7b3c]">
              <ClipboardList size={25} strokeWidth={1.7} />
            </div>
            <div className="min-w-0">
              <h1 className="text-xl font-semibold text-[#0f1f3d]">Chi tiết đơn hàng</h1>
              <p className="mt-1 break-all text-sm font-medium text-[#9a7b3c]">{order.orderCode}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
              <OrderStatusBadge status={order.status} />
              {activeReturnStatus && returnRequest.data && (
                <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${returnRequestStatusClasses[activeReturnStatus]}`}>
                  {getReturnProgress(returnRequest.data)}
                </span>
              )}

              <button type="button" disabled={isFetching}
                onClick={() => {
                  void refetch();
                  if (canShowReturnProgress) void returnRequest.refetch();
                }}
                title="Cập nhật đơn hàng" aria-label="Cập nhật đơn hàng"
                className="flex h-9 w-9 items-center justify-center rounded-md border border-gray-200 text-gray-500 hover:bg-[#faf8f3] disabled:opacity-50">
                <RefreshCw size={16} className={isFetching ? 'animate-spin' : ''} />
              </button>
            </div>
        </div>

        {/* Tổng quan đơn hàng */}
        <div className="grid grid-cols-2 gap-4 border-t border-gray-100 bg-[#faf8f3] px-4 py-4 sm:grid-cols-4 sm:px-5">
          <InfoRow icon={CalendarDays} label="Ngày đặt hàng">
            {formatOrderDate(order.createdAt)}
          </InfoRow>

          <InfoRow icon={ShoppingBag} label="Số lượng sản phẩm">
            {order.totalQuantity} sản phẩm
          </InfoRow>

          <InfoRow icon={CreditCard} label="Phương thức thanh toán">
            {PAYMENT_METHOD_LABEL[order.paymentMethod]}
          </InfoRow>

          <InfoRow icon={Wallet} label="Giá trị đơn hàng">
            <span className="font-semibold text-[#9a7b3c]">{formatOrderPrice(order.totalAmount)}</span>
          </InfoRow>
        </div>

        {/* Thông báo giao hàng thành công */}
        {order.status === 'DELIVERED' && order.deliveredAt && (
          <div className="m-4 flex items-start gap-3 rounded-lg border border-emerald-100 bg-emerald-50 p-3.5">
            <PackageCheck size={21} className="shrink-0 text-emerald-600" />
            <div>
              <p className="text-sm font-semibold text-emerald-800">
                Đơn hàng đã giao thành công
              </p>

              <p className="mt-1 text-xs text-emerald-700">
                Thời gian ghi nhận: {formatOrderDate(order.deliveredAt)}
              </p>

              <p className="mt-1 text-xs leading-relaxed text-emerald-700">
                Vui lòng kiểm tra sản phẩm và thông tin bảo hành bên dưới.
              </p>
            </div>
          </div>
        )}

        {/* Thông báo đơn hàng đã hoàn thành */}
        {order.status === 'COMPLETED' && (
          <div className="m-4 flex items-start gap-3 rounded-lg border border-emerald-100 bg-emerald-50 p-3.5">
            <CheckCircle2 size={21} className="shrink-0 text-emerald-600" />
            <div>
              <p className="text-sm font-semibold text-emerald-800">
                Đơn hàng đã hoàn tất
              </p>

              {order.completedAt && (
                <p className="mt-1 text-xs text-emerald-700">
                  Hoàn tất lúc: {formatOrderDate(order.completedAt)}
                </p>
              )}

              <p className="mt-1 text-xs text-emerald-700">
                Cảm ơn bạn đã tin tưởng và mua hàng.
              </p>
            </div>
          </div>
        )}

        {/* Lý do hủy đơn hàng */}
        {order.cancellationReason && (
          <div className="m-4 flex items-start gap-3 rounded-lg border border-red-100 bg-red-50 p-3.5">
            <AlertCircle size={19} className="shrink-0 text-red-600" />
            <div className="min-w-0">
              <p className="text-sm font-semibold text-red-800">Lý do hủy đơn hàng</p>
              <p className="mt-1 break-words text-sm text-red-700">{order.cancellationReason}</p>
            </div>
          </div>
        )}

        {/* Thông báo khoản thanh toán đang chờ hoàn tiền */}
        {order.paymentStatus === 'REFUND_PENDING' && (
          <div className="m-4 flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 p-3.5">
            <Clock size={19} className="shrink-0 text-amber-600" />
            <div>
              <p className="text-sm font-semibold text-amber-800">
                Đang chờ xử lý hoàn tiền
              </p>
              <p className="mt-1 text-xs leading-relaxed text-amber-700">
                Khoản thanh toán của bạn đang chờ cửa hàng xử lý hoàn tiền.
                Giao dịch hoàn tiền chưa được xác nhận hoàn tất.
              </p>
            </div>
          </div>
        )}

        {/* Thông báo kết quả hoàn tiền thực tế */}
        {['REFUNDED', 'PARTIALLY_REFUNDED'].includes(order.paymentStatus) && (
          <div className="m-4 flex items-start gap-3 rounded-lg border border-emerald-100 bg-emerald-50 p-3.5">
            <CheckCircle2 size={19} className="shrink-0 text-emerald-600" />
            <div>
              <p className="text-sm font-semibold text-emerald-800">
                {order.paymentStatus === 'REFUNDED'
                  ? 'Đã hoàn tiền'
                  : 'Đã hoàn tiền một phần'}
              </p>
              <p className="mt-1 text-xs text-emerald-700">
                Vui lòng kiểm tra thông tin giao dịch tại mục thanh toán.
              </p>
            </div>
          </div>
        )}

        {/* Đơn hàng COD chưa thu tiền và đã hủy thanh toán */}
        {isReturned && order.paymentMethod === 'COD' &&
          order.paymentStatus === 'CANCELLED' && (
            <div className="m-4 rounded-lg border border-gray-200 bg-gray-50 p-3.5">
              <p className="text-sm font-semibold text-gray-700">
                Đã hủy thanh toán COD
              </p>
              <p className="mt-1 text-xs text-gray-600">
                Đơn hàng không phát sinh khoản thanh toán cần hoàn tiền.
              </p>
            </div>
        )}

        {/* Thông báo chờ thanh toán VNPay */}
        {order.status === 'PENDING_PAYMENT' && order.expiresAt && (
          <div className="m-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-200 bg-amber-50 p-3.5">
            <div className="flex items-start gap-3">
              <Clock size={20} className="shrink-0 text-amber-600" />
              <div>
                <p className="text-sm font-semibold text-amber-800">Đơn hàng đang chờ thanh toán</p>
                <p className="mt-1 text-xs text-amber-700">Thời hạn: {formatOrderDate(order.expiresAt)}</p>
              </div>
            </div>

            {canContinuePayment && (
              <Link href={`/payment/result?orderId=${encodeURIComponent(order.orderId)}`}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#9a7b3c] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#826731]">
                <CreditCard size={16} /> Tiếp tục thanh toán
              </Link>
            )}
          </div>
        )}
      </div>

      {/* Tiến trình đơn hàng */}
      <OrderStatusTimeline status={order.status} histories={order.statusHistory} createdAt={order.createdAt} />

      {/* Bố cục nội dung chính và sidebar */}
      <div className="grid min-w-0 items-start gap-4 xl:grid-cols-[minmax(0,1fr)_340px]">

        {/* CỘT TRÁI: Sản phẩm, vận chuyển và ghi chú */}
        <div className="min-w-0 space-y-4">

          {/* Danh sách sản phẩm */}
          <SectionCard icon={ShoppingBag} title={`Sản phẩm đã đặt (${order.totalQuantity})`}
            description="Chi tiết sản phẩm và chính sách bảo hành">
            <OrderItemList
                items={order.items}
                reviewContext={{ userId, orderId: order.orderId }}
                orderStatus={order.status}
                showWarranty
                showSerials={
                  ['DELIVERED', 'COMPLETED', 'RETURNED'].includes(order.status) ||
                  (isReturning && Boolean(order.deliveredAt))
                }
              />
          </SectionCard>

          {/* Thông tin vận chuyển */}
          <SectionCard icon={Truck} title="Thông tin vận chuyển"
            description="Theo dõi quá trình giao nhận đơn hàng">

            {order.shipments.length === 0 ? (
              <div className="flex flex-col items-center rounded-lg border border-dashed border-gray-200 bg-gray-50/60 px-4 py-6 text-center">
                <div className="mb-2.5 flex h-11 w-11 items-center justify-center rounded-full bg-gray-100 text-gray-400">
                  <Package size={23} strokeWidth={1.5} />
                </div>
                <p className="text-sm font-medium text-gray-700">Chưa có thông tin vận đơn</p>
                <p className="mt-1 text-xs text-gray-500">Thông tin sẽ được hiển thị khi đơn hàng có vận đơn.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {order.shipments.map((shipment) => (
                  <div key={shipment.shipmentId} className="overflow-hidden rounded-lg border border-gray-200">

                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 bg-gray-50 px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Truck size={18} className="text-[#9a7b3c]" />
                        <span className="text-sm font-semibold text-gray-800">
                          {shipment.provider === 'GHN' ? 'Giao Hàng Nhanh' : shipment.provider}
                        </span>
                      </div>
                      <span className="rounded-full border border-gray-200 bg-white px-2.5 py-1 text-xs font-medium text-gray-600">
                       {SHIPMENT_STATUS_LABEL[shipment.status] ?? shipment.status}
                      </span>
                    </div>

                    <div className="grid gap-4 p-4 sm:grid-cols-2">
                      <InfoRow icon={Package} label="Mã vận đơn">
                        <span className="break-all font-semibold text-[#9a7b3c]">
                          {shipment.trackingCode ?? 'Chưa cập nhật'}
                        </span>
                      </InfoRow>

                      {shipment.expectedDeliveryAt && (
                        <InfoRow icon={CalendarDays} label="Dự kiến giao hàng">
                          {formatOrderDate(shipment.expectedDeliveryAt)}
                        </InfoRow>
                      )}

                      {shipment.pickedUpAt && (
                        <InfoRow icon={Truck} label="Thời gian lấy hàng">
                          {formatOrderDate(shipment.pickedUpAt)}
                        </InfoRow>
                      )}

                      {shipment.deliveredAt && (
                        <InfoRow icon={CalendarDays} label="Giao hàng thành công">
                          <span className="text-green-700">{formatOrderDate(shipment.deliveredAt)}</span>
                        </InfoRow>
                      )}

                      {shipment.returnedAt && (
                        <InfoRow icon={CalendarDays} label="GHN ghi nhận hoàn hàng">
                          {formatOrderDate(shipment.returnedAt)}
                        </InfoRow>
                      )}

                      {shipment.cancelledAt && (
                        <InfoRow icon={CalendarDays} label="Thời gian hủy vận đơn">
                          {formatOrderDate(shipment.cancelledAt)}
                        </InfoRow>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </SectionCard>

          {/* Ghi chú của khách hàng */}
          {order.customerNote && (
            <SectionCard icon={MessageSquare} title="Ghi chú đơn hàng">
              <div className="rounded-r-lg border-l-[3px] border-[#9a7b3c] bg-[#faf8f3] px-4 py-3">
                <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-gray-700">
                  {order.customerNote}
                </p>
              </div>
            </SectionCard>
          )}
        </div>

        {/* CỘT PHẢI: Chi phí, thao tác, người nhận và thanh toán */}
        <aside className="min-w-0 space-y-4">

          {/* Tổng kết chi phí */}
          <SectionCard icon={ReceiptText} title="Tổng thanh toán">
            <div className="space-y-3">
              <PriceRow label="Tạm tính">
                {formatOrderPrice(order.subtotal)}
              </PriceRow>

              <PriceRow label="Phí vận chuyển">
                {formatOrderPrice(order.shippingFee)}
              </PriceRow>

              <PriceRow label="Giảm giá">
                <span className={order.discountAmount > 0 ? 'text-green-700' : ''}>
                  {order.discountAmount > 0 ? '-' : ''}{formatOrderPrice(order.discountAmount)}
                </span>
              </PriceRow>

              <div className="border-t border-dashed border-gray-200 pt-3">
                <div className="rounded-lg border border-[#e9e4da] bg-[#faf8f3] p-3.5">
                  <p className="text-xs font-medium text-gray-600">Tổng giá trị đơn hàng</p>
                  <p className="mt-1 text-right text-2xl font-bold text-[#9a7b3c]">
                    {formatOrderPrice(order.totalAmount)}
                  </p>
                </div>
              </div>
            </div>
          </SectionCard>

          {/* Thao tác đơn hàng của khách hàng */}
          <OrderActions
                key={`${userId}:${order.orderId}`}
                userId={userId}
                order={order}
                orderFetching={isFetching}
              />

          {/* Thông tin người nhận */}
          <SectionCard icon={MapPin} title="Địa chỉ nhận hàng">
            <div className="space-y-4">
              <InfoRow icon={UserRound} label="Người nhận">
                <span className="font-semibold text-[#0f1f3d]">{order.recipient.fullName}</span>
              </InfoRow>

              <InfoRow icon={Phone} label="Số điện thoại">
                {order.recipient.phone}
              </InfoRow>

              {order.recipient.email && (
                <InfoRow icon={Mail} label="Email">
                  <span className="break-all">{order.recipient.email}</span>
                </InfoRow>
              )}

              <div className="border-t border-gray-100 pt-3">
                <InfoRow icon={MapPin} label="Địa chỉ giao hàng">
                  {order.recipient.fullAddress}
                </InfoRow>
              </div>
            </div>
          </SectionCard>

          {/* Thông tin thanh toán */}
          <SectionCard icon={Wallet} title="Thông tin thanh toán">
            <div className="space-y-3">
              <InfoRow icon={CreditCard} label="Phương thức thanh toán">
                {PAYMENT_METHOD_LABEL[order.paymentMethod]}
              </InfoRow>

              <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-gray-100 bg-gray-50 p-3">
                <span className="text-xs font-medium text-gray-600">Trạng thái</span>
                <PaymentStatusBadge status={order.paymentStatus} />
              </div>

              {/* Thông tin thanh toán COD */}
                {order.paymentMethod === 'COD' && (
                  <p className={`rounded-md p-3 text-xs leading-relaxed ${
                    order.paymentStatus === 'PAID'
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-gray-50 text-gray-600'
                  }`}>
                    {order.paymentStatus === 'PAID'
                      ? 'Hệ thống đã ghi nhận thanh toán khi nhận hàng.'
                      : order.paymentStatus === 'UNPAID'
                        ? 'Thanh toán COD được cập nhật tự động theo thông tin giao hàng.'
                        : 'Vui lòng theo dõi trạng thái thanh toán của đơn hàng.'}
                  </p>
                )}

              {/* Danh sách giao dịch thanh toán */}
              {order.payments.length > 0 && (
                <div className="space-y-3 border-t border-gray-100 pt-3">
                  <div className="flex items-center gap-2">
                    <ReceiptText size={15} className="text-[#9a7b3c]" />
                    <h3 className="text-xs font-semibold text-gray-700">Chi tiết giao dịch</h3>
                  </div>

                  {order.payments.map((payment) => (
                    <div key={payment.paymentId} className="space-y-3 rounded-lg border border-gray-200 p-3">

                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="text-xs text-gray-500">Số tiền giao dịch</p>
                          <p className="mt-0.5 text-base font-semibold text-[#9a7b3c]">
                            {formatOrderPrice(payment.amount)}
                          </p>
                        </div>
                        <PaymentStatusBadge status={payment.status} />
                      </div>

                      <div className="space-y-2 border-t border-gray-100 pt-3">
                        <div>
                          <p className="text-xs text-gray-500">Mã giao dịch</p>
                          <p className="mt-1 break-all text-xs font-medium text-gray-700">
                            {payment.transactionRef}
                          </p>
                        </div>

                        {payment.paidAt && (
                          <div className="flex flex-wrap justify-between gap-2 text-xs">
                            <span className="text-gray-500">Thanh toán lúc</span>
                            <span className="font-medium text-gray-700">{formatOrderDate(payment.paidAt)}</span>
                          </div>
                        )}

                        {payment.bankCode && (
                          <div className="flex justify-between gap-2 text-xs">
                            <span className="text-gray-500">Ngân hàng</span>
                            <span className="font-medium text-gray-700">{payment.bankCode}</span>
                          </div>
                        )}

                        {payment.refundedAmount > 0 && (
                          <div className="flex justify-between gap-2 rounded-md bg-green-50 p-2 text-xs text-green-700">
                            <span>Số tiền đã hoàn</span>
                            <span className="font-semibold">{formatOrderPrice(payment.refundedAmount)}</span>
                          </div>
                        )}

                        {payment.refundedAt && (
                          <div className="flex flex-wrap justify-between gap-2 text-xs">
                            <span className="text-gray-500">Hoàn tiền lúc</span>
                            <span className="font-medium text-gray-700">{formatOrderDate(payment.refundedAt)}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </SectionCard>
        </aside>
      </div>
    </section>
  );
}
