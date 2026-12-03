import Link from 'next/link';
import { ImageOff, ShieldCheck, Package, Barcode } from 'lucide-react';
import type { OrderItemResponse } from '../types/order.type';
import {formatOrderPrice, formatOrderAttributes, formatWarrantyDate,} from '../utils/order-format';

type Props = {
  items: OrderItemResponse[];
  showWarranty?: boolean;
  showSerials?: boolean;
};

export default function OrderItemList({items, showWarranty = false, showSerials = false}: Props) {
  // Hiển thị khi đơn hàng không có sản phẩm.
  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 py-8 text-center text-gray-400">
        <Package size={32} strokeWidth={1.5} />
        <p className="text-sm">Không có thông tin sản phẩm.</p>
      </div>
    );
  }

  return (
    <div className="divide-y divide-gray-100">
      {items.map(item => {
        const attributes = formatOrderAttributes(item.attributes);
        const productUrl = `/products/${encodeURIComponent(item.productSlug)}`;
        const hasDiscount = item.originalPrice > item.unitPrice;
        const serials = item.serials ?? [];

        // Kiểm tra chính sách bảo hành tại thời điểm đặt hàng.
        const hasWarranty = typeof item.warrantyDuration === 'number' &&
          item.warrantyDuration > 0 &&
          (item.warrantyUnit === 'MONTH' || item.warrantyUnit === 'YEAR');

        // Đếm số serial đã được Backend ghi nhận đầy đủ ngày bảo hành.
        const warrantyCount = new Set(
          serials.filter(serial =>
            Boolean(serial.warrantyStartDate && serial.warrantyEndDate)
          ).map(serial => serial.serialId)
        ).size;

        const warrantyRecorded = hasWarranty && item.quantity > 0 &&
          serials.length === item.quantity && warrantyCount === item.quantity;

        return (
          <div key={item.orderItemId} className="flex items-start gap-3 py-5 sm:gap-5">

            {/* Ảnh sản phẩm tại thời điểm đặt hàng */}
            <Link href={productUrl}
              className="group flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-gray-200 bg-gray-50 transition-colors hover:border-[#9a7b3c] sm:h-28 sm:w-28">
              {item.imageUrl ? (
                <img src={item.imageUrl} alt={item.productName} loading="lazy"
                  className="h-full w-full object-contain p-2 transition-transform duration-300 group-hover:scale-105" />
              ) : (
                <div className="flex flex-col items-center gap-1.5 text-gray-400">
                  <ImageOff size={24} strokeWidth={1.5} />
                  <span className="text-[10px]">Không có ảnh</span>
                </div>
              )}
            </Link>

            {/* Thông tin sản phẩm và thành tiền */}
            <div className="grid min-w-0 flex-1 gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:gap-5">
              <div className="min-w-0 space-y-2">
                <Link href={productUrl}
                  className="line-clamp-2 text-sm font-semibold leading-relaxed text-gray-900 transition-colors hover:text-[#9a7b3c] sm:text-base">
                  {item.productName}
                </Link>

                {/* Mã SKU */}
                <p className="break-all text-xs text-gray-500">
                  SKU: <span className="font-medium text-gray-600">{item.sku}</span>
                </p>

                {/* Thuộc tính biến thể */}
                {attributes && (
                  <div className="flex flex-wrap gap-1.5">
                    <span className="break-words rounded-md border border-gray-100 bg-gray-50 px-2.5 py-1 text-xs leading-relaxed text-gray-600">
                      {attributes}
                    </span>
                  </div>
                )}

                {/* Giá bán và giá gốc */}
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                  <span className="text-sm font-semibold text-[#9a7b3c]">
                    {formatOrderPrice(item.unitPrice)}
                  </span>

                  {hasDiscount && (
                    <span className="text-xs text-gray-400 line-through">
                      {formatOrderPrice(item.originalPrice)}
                    </span>
                  )}
                </div>

                {/* Số lượng */}
                <div className="flex items-center gap-2 text-xs text-gray-500">
                  <span>Số lượng:</span>
                  <span className="rounded border border-gray-200 bg-gray-50 px-2 py-0.5 font-medium text-gray-700">
                    × {item.quantity}
                  </span>
                </div>

                {/* Chính sách bảo hành sản phẩm */}
                {showWarranty && (
                  <div className="space-y-2 rounded-lg bg-[#faf8f3] p-3">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-[#9a7b3c]">
                      <ShieldCheck size={15} className="shrink-0" />
                      {hasWarranty
                        ? `Bảo hành ${item.warrantyDuration} ${item.warrantyUnit === 'YEAR' ? 'năm' : 'tháng'}`
                        : 'Không áp dụng bảo hành'}
                    </div>

                    {hasWarranty && item.warrantyDescription && (
                      <p className="whitespace-pre-wrap break-words text-xs leading-relaxed text-gray-500">
                        {item.warrantyDescription}
                      </p>
                    )}

                    {hasWarranty && (
                      <p className={`text-[11px] ${
                        warrantyRecorded ? 'font-medium text-emerald-700' : 'text-gray-500'
                      }`}>
                        {warrantyRecorded
                          ? 'Đã ghi nhận thông tin bảo hành.'
                          : serials.length > 0
                            ? 'Thông tin ngày bảo hành đang được cập nhật.'
                            : 'Bảo hành được ghi nhận khi giao hàng thành công.'}
                      </p>
                    )}
                  </div>
                )}

                {/* Serial và ngày bảo hành thực tế của từng sản phẩm */}
                {showSerials && serials.length > 0 && (
                  <div className="mt-3 space-y-2 rounded-lg border border-[#e9e4da] bg-[#faf8f3] p-3">
                    <div className="flex items-center gap-2">
                      <Barcode size={16} className="shrink-0 text-[#9a7b3c]" />
                      <p className="text-xs font-semibold text-[#0f1f3d]">
                        Số serial sản phẩm
                      </p>
                    </div>

                    {serials.map(serial => {
                      const hasWarrantyDate = Boolean(
                        serial.warrantyStartDate || serial.warrantyEndDate
                      );

                      const hasFullWarrantyDate = Boolean(
                        serial.warrantyStartDate && serial.warrantyEndDate
                      );

                      return (
                        <div key={serial.serialId}
                          className="space-y-2 rounded-md border border-[#e9e4da] bg-white p-2.5">

                          <div className="flex items-center gap-2">
                            <Barcode size={15} className="shrink-0 text-[#9a7b3c]" />
                            <span className="break-all text-xs font-semibold text-gray-700">
                              {serial.serialNumber}
                            </span>
                          </div>

                          {/* Hiển thị ngày bảo hành do Backend cung cấp */}
                          {showWarranty && hasWarrantyDate && (
                            <div className={`rounded-md p-2.5 ${
                              hasFullWarrantyDate
                                ? 'bg-emerald-50 text-emerald-800'
                                : 'bg-amber-50 text-amber-800'
                            }`}>
                              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                                <div>
                                  <p className="text-[10px] opacity-80">Ngày bắt đầu</p>
                                  <p className="mt-0.5 text-xs font-semibold">
                                    {formatWarrantyDate(serial.warrantyStartDate)}
                                  </p>
                                </div>

                                <div>
                                  <p className="text-[10px] opacity-80">Ngày hết hạn</p>
                                  <p className="mt-0.5 text-xs font-semibold">
                                    {formatWarrantyDate(serial.warrantyEndDate)}
                                  </p>
                                </div>
                              </div>

                              {!hasFullWarrantyDate && (
                                <p className="mt-2 text-[10px]">
                                  Thông tin bảo hành chưa đầy đủ.
                                </p>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}

                    <p className="text-[11px] leading-relaxed text-gray-500">
                      Vui lòng cung cấp số serial khi cần hỗ trợ sản phẩm hoặc bảo hành.
                    </p>
                  </div>
                )}
              </div>

              {/* Thành tiền của sản phẩm */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-gray-100 pt-3 sm:block sm:border-0 sm:pt-0 sm:text-right">
                <p className="text-xs text-gray-500">Thành tiền</p>
                <p className="text-sm font-semibold tabular-nums text-gray-900 sm:mt-1.5 sm:text-base">
                  {formatOrderPrice(item.subtotal)}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}