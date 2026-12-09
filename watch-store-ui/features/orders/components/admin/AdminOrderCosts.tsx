import type { AdminOrderDetailResponse } from '../../types/order-admin.type';
import { formatOrderPrice } from '../../utils/order-format';
import AdminOrderSection from './AdminOrderSection';

function CostRow({ label, value, tone = 'text-[#0f1f3d]' }: { label: string; value: string; tone?: string }) {
  return (
    <div className="flex items-center justify-between gap-4 py-3 text-xs">
      <span className="text-stone-600">{label}</span>
      <span className={`shrink-0 font-medium tabular-nums ${tone}`}>{value}</span>
    </div>
  );
}

export default function AdminOrderCosts({ order }: { order: AdminOrderDetailResponse }) {
  return (
    <AdminOrderSection eyebrow="Hạch toán đơn hàng" title="Tóm Tắt Chi Phí Thanh Toán"
      action={<span className="text-[10px] text-stone-400">Tiền tệ: VND (₫)</span>}>

      <div className="divide-y divide-stone-100">
        <CostRow label={`Tạm tính (${order.totalQuantity} sản phẩm)`} value={formatOrderPrice(order.subtotal)} />
        <CostRow label="Giảm giá" value={`− ${formatOrderPrice(order.discountAmount)}`} tone="text-emerald-700" />
        <CostRow label="Phí vận chuyển" value={order.shippingFee === 0 ? 'Miễn phí' : formatOrderPrice(order.shippingFee)} />
      </div>

      <div className="mt-3 flex flex-wrap items-end justify-between gap-3 rounded-lg bg-[#f6f2e9] p-4">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-wider text-stone-500">Tổng giá trị đơn hàng</p>
          <p className="mt-1 text-[11px] text-stone-500">Phương thức: {order.paymentMethod}</p>
        </div>
        <p className="font-display text-3xl tabular-nums text-[#0f1f3d]">{formatOrderPrice(order.totalAmount)}</p>
      </div>
    </AdminOrderSection>
  );
}