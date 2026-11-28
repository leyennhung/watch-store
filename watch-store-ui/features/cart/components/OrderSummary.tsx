import Link from 'next/link';
import { formatVND } from '@/lib/format';

interface OrderSummaryProps {
  subtotal: number;
  itemCount: number;
  selectedCount: number;
  selectedItemIds: number[];
  disabled?: boolean;
}

export default function OrderSummary({
  subtotal, itemCount, selectedCount, selectedItemIds, disabled = false,
}: OrderSummaryProps) {
  const canCheckout = !disabled && selectedCount > 0 && itemCount > 0 && selectedItemIds.length > 0;

  const checkoutParams = new URLSearchParams({
    cartItemIds: selectedItemIds.join(','),
  });

  const checkoutUrl = `/checkout?${checkoutParams.toString()}`;

  const checkoutClassName = 'mt-5 block w-full rounded bg-[#0f1f3d] py-3.5 text-center text-[11px] font-semibold uppercase tracking-[0.15em] text-white';

  return (
    <aside className="rounded-xl border border-stone-200 bg-white p-5 lg:sticky lg:top-24 lg:self-start">

      {/* Tiêu đề */}
      <h2 className="font-display text-xl text-[#0f1f3d]">Tóm Tắt Đơn Hàng</h2>
      <p className="mt-1 text-[11px] text-stone-500">Thông tin các sản phẩm đã chọn</p>

      {/* Chi tiết đơn hàng */}
      <div className="mt-4 divide-y divide-stone-100">

        <div className="flex justify-between gap-4 py-3 text-xs">
          <span className="text-stone-600">Sản phẩm đã chọn</span>
          <span className="font-medium tabular-nums">{selectedCount} loại</span>
        </div>

        <div className="flex justify-between gap-4 py-3 text-xs">
          <span className="text-stone-600">Tổng số lượng</span>
          <span className="font-medium tabular-nums">{itemCount} chiếc</span>
        </div>

        <div className="flex justify-between gap-4 py-3 text-xs">
          <span className="text-stone-600">Tạm tính</span>
          <span className="font-medium tabular-nums">{formatVND(subtotal)}</span>
        </div>

        <div className="flex justify-between gap-4 py-3 text-xs">
          <span className="text-stone-600">Phí vận chuyển</span>
          <span className="text-stone-500">Tính khi thanh toán</span>
        </div>
      </div>

      {/* Tổng tiền hàng */}
      <div className="mt-3 rounded-lg bg-[#f6f2e9] p-4">
        <p className="text-[10px] font-semibold uppercase tracking-wider text-stone-500">Tổng tiền hàng</p>

        <p aria-live="polite" className="mt-1 text-2xl font-semibold tabular-nums text-[#0f1f3d]">
          {formatVND(subtotal)}
        </p>

        <p className="mt-1 text-[11px] text-stone-500">Chưa bao gồm phí vận chuyển.</p>
      </div>

      {/* Chưa chọn sản phẩm */}
      {selectedCount === 0 && (
        <p className="mt-3 rounded-lg border border-amber-200 bg-amber-50 p-3 text-[11px] leading-relaxed text-amber-800">
          Vui lòng chọn sản phẩm bạn muốn mua để tiếp tục thanh toán.
        </p>
      )}

      {/* Nút thanh toán */}
      {canCheckout ? (
        <Link href={checkoutUrl} className={`${checkoutClassName} transition-colors hover:bg-[#16305c]`}>
          Tiến hành thanh toán ({itemCount})
        </Link>
      ) : (
        <button type="button" disabled className={`${checkoutClassName} cursor-not-allowed opacity-40`}>
          Tiến hành thanh toán
        </button>
      )}

      <Link href="/products" className="mt-3 block text-center text-[11px] text-stone-500 hover:text-[#9a7b3c]">
        Tiếp tục mua sắm
      </Link>

      {/* Lưu ý */}
      <p className="mt-5 border-t border-stone-100 pt-4 text-[11px] leading-relaxed text-stone-500">
        Giá bán và tồn kho sẽ được xác nhận lại tại bước đặt hàng.
      </p>
    </aside>
  );
}