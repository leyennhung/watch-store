import Link from 'next/link';
import { ImageOff, ShieldCheck, Package, Barcode, ShieldX, ArrowUpRight } from 'lucide-react';

import type { OrderItemResponse, OrderStatus } from '../types/order.type';
import { formatOrderPrice, formatOrderAttributes, formatWarrantyDate, formatOrderDate } from '../utils/order-format';
import OrderItemReviewAction from './OrderItemReviewAction';

type Props = {
  items: OrderItemResponse[];
  orderStatus?: OrderStatus;
  showWarranty?: boolean;
  showSerials?: boolean;
  reviewContext?: { userId: string; orderId: string };
};

export default function OrderItemList({
  items, orderStatus, showWarranty = false, showSerials = false, reviewContext,
}: Props) {

  // Hiển thị khi đơn hàng không có sản phẩm.
  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 py-8 text-center text-gray-400">
        <Package size={32} strokeWidth={1.5} />
        <p className="text-sm">Không có thông tin sản phẩm.</p>
      </div>
    );
  }

  // Kiểm tra trạng thái đơn hàng.
  const isReturned = orderStatus === 'RETURNED';
  const isReturning = orderStatus === 'RETURNING';
  const isDelivered = orderStatus === 'DELIVERED' || orderStatus === 'COMPLETED';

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

        // Đếm serial đã được ghi nhận thu hồi bảo hành.
        const revokedCount = new Set(
          serials.filter(serial => Boolean(serial.warrantyRevokedAt))
            .map(serial => serial.serialId),
        ).size;

        // Đếm serial có thông tin bảo hành và chưa bị thu hồi.
        const warrantyCount = new Set(
          serials.filter(serial =>
            serial.status !== 'RETURNED' &&
            !serial.warrantyRevokedAt &&
            Boolean(serial.warrantyStartDate && serial.warrantyEndDate),
          ).map(serial => serial.serialId),
        ).size;

        const warrantyRecorded = !isReturned && hasWarranty &&
          item.quantity > 0 && serials.length === item.quantity &&
          warrantyCount === item.quantity;

        return (
          <div key={item.orderItemId} className="flex items-start gap-3 py-5 sm:gap-5">

            {/* Ảnh sản phẩm tại thời điểm đặt hàng */}
            <Link href={productUrl}
              className="group flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-gray-200 bg-gray-50 transition-colors hover:border-[#9a7b3c] sm:h-28 sm:w-28">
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

                {/* Thuộc tính phiên bản */}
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

                {reviewContext && (item.canReview || item.reviewId != null) && (
                  <OrderItemReviewAction userId={reviewContext.userId} orderId={reviewContext.orderId} item={item} />
                )}

                {/* Chính sách và trạng thái bảo hành sản phẩm */}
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
                      <>
                        {isReturned ? (
                          <div className="flex items-start gap-1.5 text-[11px] text-red-700">
                            <ShieldX size={15} className="shrink-0" />
                            <span>
                              {revokedCount > 0
                                ? 'Bảo hành của sản phẩm đã được thu hồi do hoàn hàng.'
                                : 'Sản phẩm đã hoàn trả, không áp dụng bảo hành cho lần mua này.'}
                            </span>
                          </div>
                        ) : isReturning ? (
                          <p className="text-[11px] text-amber-700">
                            Thông tin bảo hành sẽ được cập nhật sau khi xử lý hàng hoàn.
                          </p>
                        ) : revokedCount > 0 ? (
                          <p className="text-[11px] text-red-700">
                            Có {revokedCount} serial đã bị thu hồi bảo hành.
                          </p>
                        ) : (
                          <p className={`text-[11px] ${warrantyRecorded ? 'font-medium text-emerald-700' : 'text-gray-500'}`}>
                            {warrantyRecorded
                              ? 'Đã ghi nhận thông tin bảo hành.'
                              : serials.length > 0
                                ? 'Thông tin ngày bảo hành đang được cập nhật.'
                                : 'Bảo hành được ghi nhận khi giao hàng thành công.'}
                          </p>
                        )}
                      </>
                    )}
                  </div>
                )}

                {/* Serial lịch sử và thông tin bảo hành từng sản phẩm */}
                {showSerials && serials.length > 0 && (
                  <div className="mt-3 space-y-2 rounded-lg border border-[#e9e4da] bg-[#faf8f3] p-3">

                    <div className="flex items-center gap-2">
                      <Barcode size={16} className="shrink-0 text-[#9a7b3c]" />
                      <p className="text-xs font-semibold text-[#0f1f3d]">
                        Số serial sản phẩm
                      </p>
                    </div>

                    {serials.map(serial => {
                      const serialReturned = serial.status === 'RETURNED';
                      const warrantyRevoked = Boolean(serial.warrantyRevokedAt);
                      const hasWarrantyDate = Boolean(serial.warrantyStartDate || serial.warrantyEndDate);
                      const hasFullWarrantyDate = Boolean(serial.warrantyStartDate && serial.warrantyEndDate);

                      // Không hiển thị bảo hành như còn hiệu lực sau khi hoàn hàng.
                      const warrantyClosed = isReturned || serialReturned || warrantyRevoked;

                      // Chỉ cho phép tra cứu từ giao dịch mua đã giao thành công.
                      const canLookupWarranty = showWarranty && hasWarranty && isDelivered &&
                        !isReturning && !warrantyClosed && Boolean(serial.serialNumber?.trim());

                      // Truyền serial sang trang tra cứu bảo hành.
                      const warrantyUrl = `/warranty?${new URLSearchParams({
                        serialNumber: serial.serialNumber,
                      }).toString()}`;

                      return (
                        <div key={serial.serialId}
                          className="space-y-2 rounded-md border border-[#e9e4da] bg-white p-2.5">

                          {/* Thông tin serial lịch sử */}
                          <div className="flex flex-wrap items-center gap-2">
                            <Barcode size={15} className="shrink-0 text-[#9a7b3c]" />
                            <span className="min-w-0 flex-1 break-all text-xs font-semibold text-gray-700">
                              {serial.serialNumber}
                            </span>

                            {serialReturned && (
                              <span className="rounded-md bg-stone-100 px-2 py-1 text-[10px] font-medium text-stone-600">
                                Đã trả hàng
                              </span>
                            )}
                          </div>

                          {/* Thông tin thu hồi bảo hành */}
                          {showWarranty && warrantyClosed && (
                            <div className="rounded-md border border-red-100 bg-red-50 p-2.5 text-red-700">
                              <div className="flex items-center gap-1.5">
                                <ShieldX size={15} className="shrink-0" />
                                <p className="text-[11px] font-semibold">
                                  {warrantyRevoked
                                    ? 'Bảo hành đã được thu hồi'
                                    : 'Sản phẩm không còn áp dụng bảo hành cho đơn hàng này'}
                                </p>
                              </div>

                              {serial.warrantyRevokedAt && (
                                <p className="mt-1 text-[10px]">
                                  Thu hồi lúc: {formatOrderDate(serial.warrantyRevokedAt)}
                                </p>
                              )}
                            </div>
                          )}

                          {/* Ngày bảo hành hiện tại hoặc lịch sử */}
                          {showWarranty && hasWarrantyDate && (
                            <div className={`rounded-md p-2.5 ${
                              warrantyClosed
                                ? 'bg-stone-100 text-stone-600'
                                : isReturning || !hasFullWarrantyDate
                                  ? 'bg-amber-50 text-amber-800'
                                  : 'bg-emerald-50 text-emerald-800'
                            }`}>

                              {warrantyClosed && (
                                <p className="mb-2 text-[10px] font-medium">
                                  Thông tin bảo hành trước khi hoàn hàng
                                </p>
                              )}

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

                              {!hasFullWarrantyDate && !warrantyClosed && (
                                <p className="mt-2 text-[10px]">
                                  Thông tin bảo hành chưa đầy đủ.
                                </p>
                              )}
                            </div>
                          )}

                          {/* Tra cứu bảo hành theo từng serial */}
                          {canLookupWarranty && (
                            <div className="border-t border-stone-100 pt-2">
                              <Link href={warrantyUrl} prefetch={false}
                                className="inline-flex items-center gap-1.5 rounded-md border border-[#9a7b3c]/30 bg-[#faf8f3] px-2.5 py-1.5 text-[11px] font-medium text-[#9a7b3c] transition hover:border-[#9a7b3c] hover:bg-[#9a7b3c] hover:text-white">
                                <ShieldCheck size={14} className="shrink-0" />
                                Tra cứu bảo hành
                                <ArrowUpRight size={12} className="shrink-0" />
                              </Link>
                            </div>
                          )}
                        </div>
                      );
                    })}

                    <p className="text-[11px] leading-relaxed text-gray-500">
                      {isReturned
                        ? 'Serial được lưu để phục vụ tra cứu lịch sử đơn hàng.'
                        : isReturning
                          ? 'Thông tin sản phẩm đang được xử lý theo tiến trình hoàn hàng.'
                          : 'Vui lòng cung cấp số serial khi cần hỗ trợ sản phẩm hoặc bảo hành.'}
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
