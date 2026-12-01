import { UserRound, Phone, Mail, MapPin, Truck, CreditCard } from 'lucide-react';
import type { AdminOrderDetailResponse } from '../../types/order-admin.type';
import { ADMIN_PAYMENT_METHOD } from '../../utils/admin-order-status';
import { formatOrderDate, formatOrderPrice } from '../../utils/order-format';
import { AdminPaymentBadge } from './AdminOrderBadge';
import AdminOrderSection, { AdminOrderInfo } from './AdminOrderSection';

export default function AdminOrderSidebar({ order }: { order: AdminOrderDetailResponse }) {
  const customer = order.customer;
  const recipient = order.recipient;

  const initials = (customer.fullName || '')
    .trim().split(/\s+/).slice(-2).map(s => s.charAt(0)).join('').toUpperCase();

  return (
    <>
      {/* Khách hàng và địa chỉ nhận hàng */}
      <AdminOrderSection eyebrow="Hồ sơ khách hàng" title="Khách Hàng & Người Nhận">
        <div className="flex items-center gap-3">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-[#0f1f3d] text-sm font-semibold text-white">
            {initials || <UserRound size={22} />}
          </span>
          <div className="min-w-0">
            <p className="break-words text-sm font-semibold text-[#0f1f3d]">{customer.fullName}</p>
            <p className="mt-1 break-all text-[11px] text-stone-500">{customer.email || '—'}</p>
          </div>
        </div>

        <div className="mt-4 space-y-4 border-t border-stone-100 pt-4">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-[#9a7b3c]">Thông tin giao hàng</p>

          <div className="flex items-start gap-3">
            <UserRound size={17} className="mt-0.5 shrink-0 text-[#9a7b3c]" />
            <dl><AdminOrderInfo label="Người nhận">{recipient.fullName}</AdminOrderInfo></dl>
          </div>

          <div className="flex items-start gap-3">
            <Phone size={17} className="mt-0.5 shrink-0 text-[#9a7b3c]" />
            <dl><AdminOrderInfo label="Số điện thoại"><a href={`tel:${recipient.phone}`} className="hover:text-[#9a7b3c]">{recipient.phone}</a></AdminOrderInfo></dl>
          </div>

          {recipient.email && (
            <div className="flex min-w-0 items-start gap-3">
              <Mail size={17} className="mt-0.5 shrink-0 text-[#9a7b3c]" />
              <dl className="min-w-0"><AdminOrderInfo label="Email người nhận">{recipient.email}</AdminOrderInfo></dl>
            </div>
          )}

          <div className="flex items-start gap-3">
            <MapPin size={17} className="mt-0.5 shrink-0 text-[#9a7b3c]" />
            <dl><AdminOrderInfo label="Địa chỉ nhận hàng">{recipient.fullAddress}</AdminOrderInfo></dl>
          </div>
        </div>

        {order.customerNote && (
          <div className="mt-4 rounded-lg bg-[#f6f2e9] p-3 text-xs leading-relaxed text-stone-600">
            <p className="font-semibold text-[#0f1f3d]">Ghi chú của khách hàng</p>
            <p className="mt-1 whitespace-pre-wrap break-words">{order.customerNote}</p>
          </div>
        )}
      </AdminOrderSection>

      {/* Thông tin thanh toán */}
      <AdminOrderSection eyebrow="Phương thức giao dịch" title="Hình Thức Thanh Toán">
        <div className="rounded-lg bg-[#f6f2e9] p-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#0f1f3d]">
            <CreditCard size={17} className="text-[#9a7b3c]" />
            {ADMIN_PAYMENT_METHOD[order.paymentMethod]}
          </div>
          <div className="mt-2"><AdminPaymentBadge status={order.paymentStatus} /></div>
        </div>

        <p className="mb-3 mt-4 text-[10px] font-semibold uppercase tracking-wider text-stone-500">Lịch sử giao dịch ({order.payments.length})</p>

        <div className="space-y-3">
          {order.payments.map(payment => (
            <div key={payment.paymentId} className="rounded-lg border border-stone-200 p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-display text-lg text-[#0f1f3d]">{formatOrderPrice(payment.amount)}</p>
                <AdminPaymentBadge status={payment.status} />
              </div>

              <dl className="mt-3 space-y-2 border-t border-stone-100 pt-3">
                <AdminOrderInfo label="Mã giao dịch">{payment.transactionRef}</AdminOrderInfo>

                {payment.providerTransactionNo && <AdminOrderInfo label="Mã giao dịch nhà cung cấp">{payment.providerTransactionNo}</AdminOrderInfo>}
                {payment.bankCode && <AdminOrderInfo label="Ngân hàng">{payment.bankCode}</AdminOrderInfo>}

                <AdminOrderInfo label="Thời gian tạo">{formatOrderDate(payment.createdAt)}</AdminOrderInfo>

                {payment.paidAt && <AdminOrderInfo label="Thời gian thanh toán">{formatOrderDate(payment.paidAt)}</AdminOrderInfo>}
                {payment.expiresAt && <AdminOrderInfo label="Hạn thanh toán">{formatOrderDate(payment.expiresAt)}</AdminOrderInfo>}

                {payment.refundedAmount > 0 && (
                  <div className="rounded-md bg-emerald-50 p-2">
                    <AdminOrderInfo label="Số tiền đã hoàn">{formatOrderPrice(payment.refundedAmount)}</AdminOrderInfo>
                  </div>
                )}
              </dl>
            </div>
          ))}

          {!order.payments.length && <p className="rounded-lg border border-dashed border-stone-200 p-4 text-center text-xs text-stone-400">Chưa có giao dịch thanh toán.</p>}
        </div>
      </AdminOrderSection>

      {/* Thông tin vận chuyển */}
      <section className="min-w-0 rounded-xl bg-[#0f1f3d] p-5 text-white">
        <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#e6c980]">Đơn vị vận chuyển</p>
        <h2 className="mt-1 font-display text-xl">Thông Tin Vận Chuyển</h2>

        <div className="mt-4 space-y-3">
          {order.shipments.map(shipment => (
            <div key={shipment.shipmentId} className="rounded-lg bg-white/10 p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="flex items-center gap-2 text-xs font-semibold">
                  <Truck size={17} className="text-[#e6c980]" />
                  {shipment.provider === 'GHN' ? 'Giao Hàng Nhanh' : shipment.provider}
                </p>
                <span className="break-all rounded bg-white/10 px-2 py-1 text-[10px]">{shipment.status}</span>
              </div>

              <dl className="mt-3 space-y-3 text-xs">
                <div>
                  <dt className="text-[10px] text-white/50">Mã vận đơn</dt>
                  <dd className="mt-1 break-all font-semibold text-[#e6c980]">{shipment.trackingCode || 'Chưa cập nhật'}</dd>
                </div>
                {shipment.expectedDeliveryAt && <div><dt className="text-[10px] text-white/50">Dự kiến giao</dt><dd className="mt-1">{formatOrderDate(shipment.expectedDeliveryAt)}</dd></div>}
                {shipment.pickedUpAt && <div><dt className="text-[10px] text-white/50">Thời gian lấy hàng</dt><dd className="mt-1">{formatOrderDate(shipment.pickedUpAt)}</dd></div>}
                {shipment.deliveredAt && <div><dt className="text-[10px] text-white/50">Thời gian giao hàng</dt><dd className="mt-1">{formatOrderDate(shipment.deliveredAt)}</dd></div>}
                {shipment.returnedAt && <div><dt className="text-[10px] text-white/50">Thời gian trả hàng</dt><dd className="mt-1">{formatOrderDate(shipment.returnedAt)}</dd></div>}
                {shipment.cancelledAt && <div><dt className="text-[10px] text-white/50">Thời gian hủy vận đơn</dt><dd className="mt-1">{formatOrderDate(shipment.cancelledAt)}</dd></div>}
              </dl>
            </div>
          ))}

          {!order.shipments.length && (
            <div className="flex items-start gap-3 rounded-lg bg-white/10 p-3">
              <Truck size={23} strokeWidth={1.5} className="shrink-0 text-[#e6c980]" />
              <div>
                <p className="text-xs font-semibold">Chưa có vận đơn</p>
                <p className="mt-1 text-[11px] leading-relaxed text-white/60">Thông tin vận chuyển sẽ được cập nhật khi đơn hàng được tạo vận đơn.</p>
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}