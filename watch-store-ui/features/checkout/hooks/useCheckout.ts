'use client';
import { useMutation, useQuery } from '@tanstack/react-query';
import { shippingService } from '../services/shipping.service';
import { useSearchParams } from 'next/navigation';
import { useAuthUser } from '@/features/auth/hooks/useAuthUser';
import { useCart } from '@/features/cart/hooks/useCart';
import { parseCartItemIds } from '../utils/checkout.utils';
import { ShippingOptionsRequest } from '../types/shipping.type';
import { checkoutService } from '../services/checkout.service';
import { CheckoutPreviewRequest } from '../types/checkout.type';

export function useCheckout() {
  const searchParams = useSearchParams();

  const { userId, isCustomer, isLoading: isLoadingAuth } = useAuthUser();

  const {
    items, isLoading, isError, error, refetch, isFetching,
  } = useCart(isCustomer ? userId : null);

  const cartItemIds = parseCartItemIds(searchParams.get('cartItemIds'));

  // Lấy đúng những CartItem được chọn
  const selectedItems = items.filter(item => cartItemIds.includes(item.id));

  // Kiểm tra sản phẩm không còn trong giỏ hàng
  const missingItemIds = cartItemIds.filter(
    id => !selectedItems.some(item => item.id === id),
  );

  // Kiểm tra sản phẩm không khả dụng
  const unavailableItems = selectedItems.filter(item => !item.purchasable);

  const totalItems = selectedItems.length;
  const totalQuantity = selectedItems.reduce((total, item) => total + item.quantity, 0);
  const subtotal = selectedItems.reduce((total, item) => total + item.subtotal, 0);

  const blocked =
    cartItemIds.length === 0 ||
    missingItemIds.length > 0 ||
    unavailableItems.length > 0;

  const canCheckout =
    Boolean(userId) &&
    isCustomer &&
    !isLoadingAuth &&
    !isLoading &&
    !isFetching &&
    !isError &&
    !blocked;

  return {
    userId,
    isCustomer,
    cartItemIds,
    selectedItems,
    missingItemIds,
    unavailableItems,
    totalItems,
    totalQuantity,
    subtotal,
    blocked,
    canCheckout,
    isLoading: isLoadingAuth || isLoading,
    isFetching,
    isError,
    error,
    refetch,
  };
}

const SHIPPING_STALE_TIME = 24 * 60 * 60 * 1000;

// Lấy danh sách tỉnh/thành phố.
export function useProvinces() {
  return useQuery({
    queryKey: ['shipping', 'provinces'],
    queryFn: shippingService.getProvinces,
    staleTime: SHIPPING_STALE_TIME,
  });
}

// Lấy danh sách quận/huyện theo tỉnh.
export function useDistricts(
  provinceId: number | null,
) {
  return useQuery({
    queryKey: ['shipping', 'districts', provinceId],

    queryFn: () =>
      shippingService.getDistricts(provinceId!),

    enabled: provinceId !== null && provinceId > 0,

    staleTime: SHIPPING_STALE_TIME,
  });
}

// Lấy danh sách phường/xã theo huyện.
export function useWards(
  districtId: number | null,
) {
  return useQuery({
    queryKey: ['shipping', 'wards', districtId],

    queryFn: () =>
      shippingService.getWards(districtId!),

    enabled: districtId !== null && districtId > 0,

    staleTime: SHIPPING_STALE_TIME,
  });
}

// Lấy phương thức vận chuyển.
export function useShippingOptions() {
  return useMutation({
    mutationFn: (payload: ShippingOptionsRequest) =>
      checkoutService.getShippingOptions(payload),

    retry: false,
  });
}

// Tính toán đơn hàng và tạo CheckoutQuote.
export function useCheckoutPreview() {
  return useMutation({
    mutationFn: (payload: CheckoutPreviewRequest) =>
      checkoutService.preview(payload),

    retry: false,
  });
}