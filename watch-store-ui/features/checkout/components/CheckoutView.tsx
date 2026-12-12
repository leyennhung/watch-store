
'use client';

import Link from 'next/link';
import { useMemo, useRef, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

import { useCheckout } from '../hooks/useCheckout';
import { useCheckoutShippingOptions, useCheckoutPreview } from '../hooks/useCheckoutQuote';
import { useQuoteCountdown } from '../hooks/useQuoteCountdown';
import { useCreateOrder } from '@/features/orders/hooks/useCreateOrder';
import { getCheckoutSignature } from '@/features/orders/utils/order-attempt';

import { paymentService } from '@/features/payment/services/payment.service';
import { redirectToVnpay } from '@/features/payment/utils/payment-url';
import { authSession } from '@/lib/auth/auth-session';
import { formatVND } from '@/lib/format';

import type { PaymentMethod } from '@/features/payment/types/payment.type';
import type { CreateOrderResponse } from '@/features/orders/types/order.type';
import type { ShippingAddressRequest, ShippingOptionsRequest } from '../types/shipping.type';
import type { CheckoutPreviewRequest } from '../types/checkout.type';

import {
  EMPTY_CHECKOUT_ADDRESS,
  normalizeCheckoutAddress,
  validateCheckoutAddress,
  isQuoteExpired,
} from '../utils/checkout-validation';

import CheckoutAddress from './CheckoutAddress';
import CheckoutShipping from './CheckoutShipping';
import CheckoutPayment from './CheckoutPayment';
import CheckoutItems from './CheckoutItems';
import CheckoutSummary from './CheckoutSummary';

// Reset toàn bộ state khi thay đổi khách hàng hoặc nhóm sản phẩm Checkout.
export default function CheckoutView() {
  const checkout = useCheckout();
  const signature = getCheckoutSignature(checkout.cartItemIds);
  const checkoutKey = `${checkout.userId ?? 'guest'}:${signature}`;

  return <CheckoutContent key={checkoutKey} checkout={checkout} />;
}

type CheckoutContentProps = {
  checkout: ReturnType<typeof useCheckout>;
};

function CheckoutContent({ checkout }: CheckoutContentProps) {
  const router = useRouter();

  // 1. Thông tin khách hàng và sản phẩm được chọn từ giỏ hàng.
  const {
    userId, isCustomer, cartItemIds, selectedItems,
    totalQuantity, subtotal, blocked, canCheckout,
    isLoading, isError, error, refetch,
  } = checkout;

  // 2. Quản lý dữ liệu form Checkout.
  const [address, setAddress] = useState<ShippingAddressRequest>({ ...EMPTY_CHECKOUT_ADDRESS });
  const [shippingServiceId, setShippingServiceId] = useState<number | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('COD');
  const [note, setNote] = useState('');
  const [createdOrder, setCreatedOrder] = useState<CreateOrderResponse | null>(null);
  const [isRedirecting, setIsRedirecting] = useState(false);

  const submittingRef = useRef(false);
  const mountedRef = useRef(false);

  // Không xử lý kết quả hoặc chuyển hướng khi đã rời Checkout.
  useEffect(() => {
    mountedRef.current = true;
    return () => { mountedRef.current = false; };
  }, []);

  const isCurrentCheckout = (sessionVersion: number) =>
    mountedRef.current && authSession.isCurrent(sessionVersion);

  // 3. Chuẩn hóa danh sách CartItem ID.
  const checkoutSignature = getCheckoutSignature(cartItemIds);

  const normalizedCartItemIds = useMemo(
    () => checkoutSignature ? checkoutSignature.split('-').map(Number) : [],
    [checkoutSignature],
  );

  // 4. Khởi tạo nghiệp vụ đặt hàng và khôi phục attempt liên quan.
  const {
    createOrder, retryOrder, completeAttempt,
    pendingAttempt, isReady, storageError, isCreatingOrder,
  } = useCreateOrder(userId ?? '', normalizedCartItemIds);

  const isSubmitting = isCreatingOrder || isRedirecting;

  const isFormLocked =
    !isReady || Boolean(storageError) || isSubmitting ||
    Boolean(pendingAttempt) || Boolean(createdOrder);

  // 5. Chuẩn hóa và kiểm tra địa chỉ nhận hàng.
  const normalizedAddress = useMemo(() => normalizeCheckoutAddress(address), [address]);
  const addressError = validateCheckoutAddress(normalizedAddress);
  const hasValidAddress = addressError === null;

  // Nhận biết thay đổi về số lượng, giá và trạng thái sản phẩm.
  const cartSignature = JSON.stringify(
    selectedItems.map(item => ({
      id: item.id,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      originalPrice: item.originalPrice,
      salePrice: item.salePrice,
      availableQuantity: item.availableQuantity,
      purchasable: item.purchasable,
    })).sort((a, b) => a.id - b.id),
  );

  // 6. Chuẩn bị request lấy phương thức vận chuyển.
  const shippingPayload = useMemo<ShippingOptionsRequest>(() => ({
    cartItemIds: normalizedCartItemIds,
    address: normalizedAddress,
  }), [normalizedCartItemIds, normalizedAddress]);

  const canRequestShipping =
    Boolean(userId) && isCustomer && canCheckout &&
    !blocked && hasValidAddress && !isFormLocked;

  // 7. Tự động lấy phương thức vận chuyển từ GHN.
  const shippingQuery = useCheckoutShippingOptions(
    userId ?? '', shippingPayload, canRequestShipping, cartSignature,
  );

  const shippingOptions = shippingQuery.data ?? [];

  // Ưu tiên dịch vụ đã chọn, mặc định chọn dịch vụ đầu tiên.
  const selectedShipping =
    shippingOptions.find(option => option.serviceId === shippingServiceId) ??
    shippingOptions[0] ?? null;

  const selectedShippingId = selectedShipping?.serviceId ?? null;

  // 8. Chuẩn bị request Checkout Preview.
  const previewPayload = useMemo<CheckoutPreviewRequest | null>(() => {
    if (!hasValidAddress || selectedShippingId === null) return null;

    return {
      cartItemIds: normalizedCartItemIds,
      address: normalizedAddress,
      shippingServiceId: selectedShippingId,
      paymentMethod,
    };
  }, [hasValidAddress, normalizedCartItemIds, normalizedAddress, selectedShippingId, paymentMethod]);

  const canRequestPreview =
    canRequestShipping && shippingQuery.isCurrent &&
    !shippingQuery.isUpdating && !shippingQuery.isError &&
    selectedShippingId !== null;

  // 9. Tự động lấy báo giá từ Backend.
  const previewQuery = useCheckoutPreview(
    userId ?? '', previewPayload, canRequestPreview, cartSignature,
  );

  const preview = previewQuery.data;

  // 10. Kiểm tra thời hạn báo giá và điều kiện đặt hàng.
  const remainingSeconds = useQuoteCountdown(preview?.expiresAt);

  const canPlaceOrder =
    canRequestPreview && isReady && !storageError &&
    Boolean(preview?.quoteToken) && preview?.purchasable === true &&
    remainingSeconds > 0 && !previewQuery.isFetching &&
    !previewQuery.isError && !isFormLocked;

  // 11. Thay đổi địa chỉ nhận hàng.
  const handleAddressChange = (nextAddress: ShippingAddressRequest) => {
    if (isFormLocked || submittingRef.current) return;

    setAddress(nextAddress);
    setShippingServiceId(null);
  };

  // 12. Thay đổi phương thức vận chuyển.
  const handleShippingChange = (serviceId: number) => {
    if (!isFormLocked && !submittingRef.current) setShippingServiceId(serviceId);
  };

  // 13. Thay đổi phương thức thanh toán.
  const handlePaymentChange = (method: PaymentMethod) => {
    if (!isFormLocked && !submittingRef.current) setPaymentMethod(method);
  };

  // 14. Cập nhật báo giá khi hết hạn hoặc xảy ra lỗi.
  const handleRefreshQuote = async () => {
    if (!canRequestPreview || isFormLocked || submittingRef.current) return;
    await previewQuery.refetch();
  };

  // 15. Xử lý sau khi Backend đã tạo Order thành công.
  const handleOrderCreated = async (order: CreateOrderResponse, sessionVersion: number) => {
    // Xóa attempt đã hoàn thành và cập nhật giỏ hàng.
    // Vẫn hoàn tất attempt nếu người dùng đã rời Checkout.
    if (!authSession.isCurrent(sessionVersion)) return;

    if (mountedRef.current) setCreatedOrder(order);
    completeAttempt();

    if (!isCurrentCheckout(sessionVersion)) return;

    // Đơn COD không cần chuyển hướng thanh toán.
    if (order.paymentMethod === 'COD') {
      toast.success('Đặt hàng thành công.');
      return;
    }

    const resultUrl = `/payment/result?orderId=${encodeURIComponent(order.orderId)}`;

    // Đơn VNPay không còn ở trạng thái chờ thanh toán.
    if (order.status !== 'PENDING_PAYMENT' || order.paymentStatus !== 'PENDING') {
      router.replace(resultUrl);
      return;
    }

    setIsRedirecting(true);

    try {
      let paymentUrl = order.paymentUrl;

      // Order đã tạo nhưng chưa nhận được URL thanh toán.
      if (!paymentUrl) {
        const payment = await paymentService.getPaymentUrl(order.orderId);
        paymentUrl = payment.paymentUrl;
      }

      if (!isCurrentCheckout(sessionVersion)) return;
      if (!paymentUrl) throw new Error('Chưa nhận được URL thanh toán VNPay.');

      // Chuyển trình duyệt sang cổng thanh toán VNPay.
      redirectToVnpay(paymentUrl);
    } catch {
      if (!isCurrentCheckout(sessionVersion)) return;

      // Không tạo Order mới nếu lấy URL thanh toán thất bại.
      toast.warning('Đơn hàng đã được tạo. Vui lòng tiếp tục thanh toán.');
      router.replace(resultUrl);
    } finally {
      if (isCurrentCheckout(sessionVersion)) setIsRedirecting(false);
    }
  };

  // 16. Khách hàng nhấn nút đặt hàng.
  const handlePlaceOrder = async () => {
    if (submittingRef.current || isFormLocked) return;

    if (!canCheckout || blocked) {
      toast.error('Vui lòng kiểm tra lại sản phẩm trong giỏ hàng.');
      return;
    }

    if (addressError) {
      toast.warning(addressError);
      return;
    }

    if (selectedShippingId === null) {
      toast.warning('Vui lòng chọn phương thức vận chuyển.');
      return;
    }

    if (!preview?.quoteToken || !preview.purchasable) {
      toast.warning('Vui lòng xác nhận báo giá trước khi đặt hàng.');
      return;
    }

    if (isQuoteExpired(preview.expiresAt)) {
      toast.warning('Báo giá đã hết hạn. Vui lòng cập nhật lại.');
      return;
    }

    if (!canPlaceOrder) return;

    const sessionVersion = authSession.getVersion();
    submittingRef.current = true;

    try {
      const order = await createOrder({
        quoteToken: preview.quoteToken,
        note: note.trim() || null,
      });

      await handleOrderCreated(order, sessionVersion);
    } catch (error) {
      if (!isCurrentCheckout(sessionVersion)) return;

      toast.error(error instanceof Error
        ? error.message
        : 'Không thể xác nhận kết quả đặt hàng.');
    } finally {
      submittingRef.current = false;
    }
  };

  // 17. Kiểm tra lại yêu cầu đặt hàng với cùng Idempotency-Key.
  const handleRetryOrder = async () => {
    if (submittingRef.current || !pendingAttempt || isSubmitting) return;

    const sessionVersion = authSession.getVersion();
    submittingRef.current = true;

    try {
      const order = await retryOrder();
      await handleOrderCreated(order, sessionVersion);
    } catch (error) {
      if (!isCurrentCheckout(sessionVersion)) return;

      toast.error(error instanceof Error
        ? error.message
        : 'Chưa thể xác nhận kết quả đặt hàng.');
    } finally {
      submittingRef.current = false;
    }
  };

  // 18. Kiểm tra xác thực khách hàng.
  if (!isLoading && (!userId || !isCustomer)) {
    return (
      <div className="mx-auto my-12 max-w-xl rounded-xl border border-stone-200 bg-white p-10 text-center">
        <h2 className="font-display text-2xl text-[#0f1f3d]">Không thể thanh toán</h2>
        <p className="mt-2 text-xs text-stone-500">
          Vui lòng đăng nhập bằng tài khoản khách hàng.
        </p>
        <Link
          href={`/login?redirect=${encodeURIComponent(`/checkout?cartItemIds=${cartItemIds.join(',')}`)}`}
          className="mt-5 inline-block rounded-lg bg-[#0f1f3d] px-6 py-3 text-xs text-white"
        >
          Đăng nhập
        </Link>
      </div>
    );
  }

  // 19. Hiển thị kết quả tạo Order trước khi kiểm tra giỏ hàng.
  if (createdOrder) {
    const isCod = createdOrder.paymentMethod === 'COD';
    const isPaid = createdOrder.paymentStatus === 'PAID';

    return (
      <div className="mx-auto my-12 max-w-xl rounded-xl border border-stone-200 bg-white p-8 text-center sm:p-10">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-2xl text-emerald-600">
          ✓
        </div>

        <h2 className="mt-5 font-display text-3xl text-[#0f1f3d]">
          {isCod || isPaid ? 'Đặt hàng thành công' : 'Đơn hàng đã được tạo'}
        </h2>

        <p className="mt-3 text-sm leading-relaxed text-stone-500">
          {isCod
            ? 'Đơn hàng của bạn đang chờ xác nhận.'
            : isPaid
              ? 'Thanh toán của bạn đã được xác nhận.'
              : 'Vui lòng hoàn tất hoặc kiểm tra thanh toán VNPay.'}
        </p>

        <div className="mt-6 space-y-3 rounded-lg bg-[#f6f2e9] p-5 text-left">
          <div className="flex justify-between gap-3 text-xs">
            <span className="text-stone-500">Mã đơn hàng</span>
            <span className="break-all text-right font-medium">{createdOrder.orderCode}</span>
          </div>

          <div className="flex justify-between gap-3 text-xs">
            <span className="text-stone-500">Phương thức</span>
            <span>{isCod ? 'Thanh toán khi nhận hàng' : 'VNPay'}</span>
          </div>

          <div className="flex justify-between gap-3 border-t border-stone-200 pt-3">
            <span className="text-sm text-stone-600">Tổng thanh toán</span>
            <span className="font-semibold text-[#0f1f3d]">{formatVND(createdOrder.totalAmount)}</span>
          </div>
        </div>

        {isRedirecting ? (
          <div className="mt-6 flex items-center justify-center gap-2 text-xs text-stone-500">
            <div className="h-4 w-4 animate-spin rounded-full border-2 border-stone-200 border-t-[#9a7b3c]" />
            Đang chuyển đến cổng thanh toán VNPay...
          </div>
        ) : (
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            {!isCod && !isPaid && (
              <Link
                href={`/payment/result?orderId=${encodeURIComponent(createdOrder.orderId)}`}
                className="rounded-lg bg-[#0f1f3d] px-6 py-3 text-xs text-white"
              >
                Kiểm tra thanh toán
              </Link>
            )}

            <Link href={isCod || isPaid ? '/orders' : '/cart'} className="rounded-lg border border-stone-200 px-6 py-3 text-xs text-[#0f1f3d]">
              {isCod || isPaid ? 'Đơn hàng của tôi' : 'Về giỏ hàng'}
            </Link>

            <Link href="/products" className="rounded-lg bg-[#0f1f3d] px-6 py-3 text-xs text-white hover:bg-[#1b3052]">
              Tiếp tục mua sắm
            </Link>
          </div>
        )}
      </div>
    );
  }

  // 20. Lỗi khi khởi tạo hoặc cập nhật dữ liệu Order Attempt.
  if (storageError) {
    return (
      <div className="mx-auto my-12 max-w-xl rounded-xl border border-red-200 bg-white p-8 text-center">
        <h2 className="font-display text-2xl text-[#0f1f3d]">Không thể khởi tạo thanh toán</h2>
        <p className="mt-3 text-sm text-red-600">{storageError}</p>

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="rounded-lg bg-[#0f1f3d] px-6 py-3 text-xs text-white"
          >
            Tải lại trang
          </button>

          <Link href="/cart" className="rounded-lg border border-stone-200 px-6 py-3 text-xs text-[#0f1f3d]">
            Quay lại giỏ hàng
          </Link>
        </div>
      </div>
    );
  }

  // 21. Đang tải thông tin Checkout.
  if (isLoading || !isReady) {
    return (
      <div className="mx-auto max-w-6xl px-6 py-24 text-center">
        <div className="mx-auto h-7 w-7 animate-spin rounded-full border-2 border-stone-200 border-t-[#9a7b3c]" />
        <p className="mt-3 text-sm text-stone-500">Đang tải thông tin thanh toán...</p>
      </div>
    );
  }

  // 22. Khôi phục yêu cầu đặt hàng có CartItem liên quan.
  // Kiểm tra trước blocked vì Backend có thể đã xóa CartItem.
  if (pendingAttempt) {
    return (
      <div className="mx-auto my-12 max-w-xl rounded-xl border border-amber-200 bg-white p-8 text-center sm:p-10">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-amber-50 text-2xl text-[#9a7b3c]">
          {isSubmitting ? (
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-amber-200 border-t-[#9a7b3c]" />
          ) : '!'}
        </div>

        <h2 className="mt-5 font-display text-2xl text-[#0f1f3d]">
          {isSubmitting ? 'Đang xử lý đơn hàng' : 'Đơn hàng chưa được xác nhận'}
        </h2>

        <p className="mt-3 text-sm leading-relaxed text-stone-500">
          {isSubmitting
            ? 'Vui lòng chờ hệ thống xử lý yêu cầu đặt hàng.'
            : 'Hệ thống chưa xác định được kết quả của yêu cầu trước đó. Bạn có thể kiểm tra lại hoặc quay về giỏ hàng để mua sản phẩm khác.'}
        </p>

        {pendingAttempt.cartItemIds.length > 0 && (
          <div className="mt-5 rounded-lg bg-stone-50 p-4 text-xs text-stone-600">
            Yêu cầu đang xử lý gồm {pendingAttempt.cartItemIds.length} mục sản phẩm.
          </div>
        )}

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            disabled={isSubmitting}
            onClick={() => void handleRetryOrder()}
            className="rounded-lg bg-[#0f1f3d] px-6 py-3 text-xs text-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSubmitting ? 'Đang xử lý...' : 'Kiểm tra lại đơn hàng'}
          </button>

          {!isSubmitting && (
            <Link href="/cart" className="rounded-lg border border-stone-200 px-6 py-3 text-xs text-[#0f1f3d] hover:border-[#9a7b3c]">
              Quay lại giỏ hàng
            </Link>
          )}
        </div>

        <p className="mt-5 text-[11px] leading-relaxed text-stone-400">
          Kiểm tra lại sẽ sử dụng yêu cầu đặt hàng cũ để tránh tạo đơn hàng trùng.
        </p>
      </div>
    );
  }

  // 23. Lỗi khi tải thông tin giỏ hàng.
  if (isError) {
    return (
      <div className="mx-auto my-12 max-w-xl rounded-xl border border-red-200 bg-white p-10 text-center">
        <h2 className="font-display text-xl text-[#0f1f3d]">Không thể tải thông tin thanh toán</h2>
        <p className="mt-2 text-xs text-red-600">
          {error instanceof Error ? error.message : 'Vui lòng thử lại sau.'}
        </p>

        <button
          type="button"
          onClick={() => void refetch()}
          className="mt-5 rounded-lg bg-[#0f1f3d] px-6 py-3 text-xs text-white"
        >
          Thử lại
        </button>
      </div>
    );
  }

  // 24. Sản phẩm không còn khả dụng hoặc chưa chọn sản phẩm.
  if (blocked) {
    return (
      <div className="mx-auto my-12 max-w-xl rounded-xl border border-stone-200 bg-white p-10 text-center">
        <h2 className="font-display text-2xl text-[#0f1f3d]">Không thể tiếp tục thanh toán</h2>
        <p className="mt-3 text-xs leading-relaxed text-stone-500">
          Chưa chọn sản phẩm hoặc một số sản phẩm không còn khả dụng.
          Vui lòng quay lại giỏ hàng để kiểm tra.
        </p>

        <Link href="/cart" className="mt-5 inline-block rounded-lg bg-[#0f1f3d] px-6 py-3 text-xs text-white">
          Quay lại giỏ hàng
        </Link>
      </div>
    );
  }

  // 25. Giao diện Checkout chính.
  return (
    <div className="mx-auto max-w-7xl px-4 pb-12 sm:px-6">

      {/* Breadcrumb */}
      <div className="pt-6 text-[11px] text-stone-500">
        <Link href="/" className="hover:text-[#9a7b3c]">Trang chủ</Link>
        <span> / </span>
        <Link href="/cart" className="hover:text-[#9a7b3c]">Giỏ hàng</Link>
        <span> / Thanh toán</span>
      </div>

      {/* Tiêu đề */}
      <div className="flex flex-wrap items-end justify-between gap-3 py-6">
        <div>
          <h1 className="font-display text-4xl text-[#0f1f3d]">Thanh Toán</h1>
          <p className="mt-2 text-xs text-stone-500">
            Hoàn tất thông tin để đặt mua sản phẩm của bạn.
          </p>
        </div>

        <Link href="/cart" className="text-xs text-stone-500 hover:text-[#9a7b3c]">
          ← Quay lại giỏ hàng
        </Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_420px]">

        {/* Cột trái: thông tin nhận hàng và thanh toán */}
        <div className="min-w-0 space-y-5">
          <CheckoutAddress
            value={address}
            disabled={isFormLocked}
            onChange={handleAddressChange}
          />

          <CheckoutShipping
            options={shippingOptions}
            selectedId={selectedShippingId}
            hasAddress={hasValidAddress}
            isLoading={shippingQuery.isUpdating}
            isError={hasValidAddress && shippingQuery.isCurrent && shippingQuery.isError}
            errorMessage={shippingQuery.error instanceof Error ? shippingQuery.error.message : undefined}
            disabled={isFormLocked}
            onChange={handleShippingChange}
            onRetry={() => {
              if (canRequestShipping && shippingQuery.isCurrent) void shippingQuery.refetch();
            }}
          />

          <CheckoutPayment
            value={paymentMethod}
            disabled={isFormLocked}
            onChange={handlePaymentChange}
          />

          {/* Ghi chú đơn hàng */}
          <section className="rounded-xl border border-stone-200 bg-white p-5 sm:p-6">
            <div className="flex items-start gap-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#f6f2e9] text-xs font-semibold text-[#9a7b3c]">
                04
              </span>

              <div>
                <h2 className="font-display text-xl text-[#0f1f3d]">Ghi chú đơn hàng</h2>
                <p className="mt-1 text-xs text-stone-500">Thông tin bổ sung cho quá trình giao hàng.</p>
              </div>
            </div>

            <textarea
              value={note}
              disabled={isFormLocked}
              onChange={event => setNote(event.target.value)}
              maxLength={500}
              rows={4}
              placeholder="Ghi chú thêm cho đơn hàng của bạn..."
              className="mt-5 w-full resize-none rounded-lg border border-stone-200 p-3 text-sm outline-none focus:border-[#9a7b3c] disabled:bg-stone-50"
            />

            <p className="mt-1 text-right text-[10px] text-stone-400">{note.length}/500</p>
          </section>
        </div>

        {/* Cột phải: danh sách sản phẩm và tổng thanh toán */}
        <aside className="min-w-0 space-y-5 lg:sticky lg:top-24 lg:self-start">
          <CheckoutItems items={preview?.items ?? selectedItems} />

          <CheckoutSummary
            subtotal={preview?.subtotal ?? subtotal}
            totalQuantity={preview?.totalQuantity ?? totalQuantity}
            shippingFee={preview?.shippingFee ?? selectedShipping?.fee ?? null}
            discountAmount={preview?.discountAmount ?? 0}
            totalAmount={preview?.totalAmount ?? null}
            paymentMethod={paymentMethod}
            hasQuote={Boolean(preview?.quoteToken)}
            remainingSeconds={remainingSeconds}
            isLoadingPreview={canRequestPreview && previewQuery.isFetching}
            previewError={
              canRequestPreview && previewQuery.isError
                ? previewQuery.error instanceof Error
                  ? previewQuery.error.message
                  : 'Không thể xác nhận báo giá.'
                : null
            }
            disabled={!canPlaceOrder}
            isSubmitting={isSubmitting}
            onRefreshQuote={() => void handleRefreshQuote()}
            onSubmit={() => void handlePlaceOrder()}
          />

          <div className="rounded-lg border border-stone-200 bg-stone-50 p-4">
            <p className="text-center text-[11px] leading-relaxed text-stone-500">
              Thông tin cá nhân của bạn được sử dụng để xử lý đơn hàng và giao sản phẩm.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
