'use client';

import {
  useMutation,
  useQuery,
} from '@tanstack/react-query';

import { paymentService } from '../services/payment.service';

// Lấy lại URL thanh toán VNPay.
export function useVnpayPaymentUrl() {
  return useMutation({
    mutationFn: (orderId: string) =>
      paymentService.getPaymentUrl(orderId),

    retry: false,
  });
}

// Kiểm tra trạng thái thanh toán.
export function usePaymentStatus(
  userId: string,
  orderId: string,
  pollingEnabled = true,
) {
  return useQuery({
    queryKey: ['payment', userId, orderId],

    queryFn: () =>
      paymentService.getPaymentStatus(orderId),

    enabled: Boolean(userId && orderId),

    staleTime: 0,

    // Gọi lại mỗi 3 giây nếu VNPay chưa xác nhận giao dịch.
    refetchInterval: (query) => {
      if (!pollingEnabled) {
        return false;
      }

      return query.state.data?.status === 'PENDING'
        ? 3000
        : false;
    },

    refetchIntervalInBackground: false,

    retry: false,
  });
}