import { http } from '@/lib/http/http-client';
import type { WarrantyLookupResponse } from '../types/warranty.type';

export const warrantyService = {
  // Tra cứu thông tin bảo hành theo số serial sản phẩm.
  lookupWarranty: (serialNumber: string): Promise<WarrantyLookupResponse> => {
    const query = new URLSearchParams({ serialNumber: serialNumber.trim() });
    return http.get<WarrantyLookupResponse>(`/warranties/lookup?${query.toString()}`);
  },
};