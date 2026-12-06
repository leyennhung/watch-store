'use client';

import { useQuery } from '@tanstack/react-query';
import { warrantyService } from '../services/warranty.service';

export function useWarrantyLookup(serial: string, attempt: number) {
  return useQuery({
    queryKey: ['warranty', serial, attempt],
    queryFn: () => warrantyService.lookupWarranty(serial),
    enabled: !!serial.trim(),
    retry: false,
    staleTime: 0,
    gcTime: 0,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    refetchOnMount: false,
  });
}