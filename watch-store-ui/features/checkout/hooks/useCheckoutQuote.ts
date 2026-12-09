'use client';
import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { checkoutService } from '../services/checkout.service';
import type {ShippingOptionsRequest} from '../types/shipping.type';
import type {CheckoutPreviewRequest,} from '../types/checkout.type';

// Trì hoãn cập nhật dữ liệu để tránh gọi API liên tục.
function useDebouncedValue<T>(value: T, delay = 600): T {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => window.clearTimeout(timeout);
  }, [value, delay]);

  return debouncedValue;
}

// Lấy phương thức vận chuyển.
export function useCheckoutShippingOptions(
  userId: string,
  payload: ShippingOptionsRequest,
  enabled: boolean,
  cartSignature: string,
) {
  const debouncedPayload = useDebouncedValue(payload);

  const isCurrent =
    JSON.stringify(payload) === JSON.stringify(debouncedPayload);

  const query = useQuery({
    queryKey: [
      'checkout',
      userId,
      'shipping-options',
      debouncedPayload,
      cartSignature,
    ],

    queryFn: () =>
      checkoutService.getShippingOptions(debouncedPayload),

    enabled: Boolean(userId) && enabled && isCurrent,

    staleTime: 60_000,
    gcTime: 0,

    retry: false,
    refetchOnWindowFocus: false,
  });

  return {
    ...query,
    data: enabled && isCurrent ? query.data : undefined,
    isUpdating: enabled && (!isCurrent || query.isFetching),
    isCurrent,
  };
}

// Tính tổng tiền và tạo CheckoutQuote.
export function useCheckoutPreview(
  userId: string,
  payload: CheckoutPreviewRequest | null,
  enabled: boolean,
  cartSignature: string,
) {
  const query = useQuery({
    queryKey: [
      'checkout',
      userId,
      'preview',
      payload,
      cartSignature,
    ],

    queryFn: () => {
      if (!payload) {
        throw new Error('Thông tin thanh toán không hợp lệ.');
      }

      return checkoutService.preview(payload);
    },

    enabled: Boolean(userId) && enabled && payload !== null,

    staleTime: 0,
    gcTime: 0,

    retry: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });

  return {
    ...query,
    data: enabled && payload ? query.data : undefined,
  };
}