'use client';
import { useQuery } from '@tanstack/react-query';
import { shippingService } from '../services/shipping.service';

const STALE_TIME = 24 * 60 * 60 * 1000;

// Danh sách tỉnh/thành phố.
export function useProvinces(enabled = true) {
  return useQuery({
    queryKey: ['shipping', 'ghn', 'provinces'],
    queryFn: shippingService.getProvinces,
    enabled,
    staleTime: STALE_TIME,
    retry: 1,
  });
}

// Danh sách quận/huyện theo tỉnh.
export function useDistricts(provinceId: number,enabled = true,) {
  return useQuery({
    queryKey: ['shipping', 'ghn', 'districts', provinceId],
    queryFn: () => shippingService.getDistricts(provinceId),
    enabled: enabled && provinceId > 0,
    staleTime: STALE_TIME,
    retry: 1,
  });
}

// Danh sách phường/xã theo huyện.
export function useWards(districtId: number, enabled = true) {
  return useQuery({
    queryKey: ['shipping', 'ghn', 'wards', districtId],
    queryFn: () => shippingService.getWards(districtId),
    enabled: enabled && districtId > 0,
    staleTime: STALE_TIME,
    retry: 1,
  });
}