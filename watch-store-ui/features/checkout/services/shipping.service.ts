import { http } from '@/lib/http/http-client';

import type {
  ProvinceResponse,
  DistrictResponse,
  WardResponse,
  GhnProvinceResponse,
} from '../types/shipping.type';

const BASE_URL = '/shipping/ghn';

export const shippingService = {
  // Lấy danh sách tỉnh/thành phố.
 getProvinces: async (): Promise<ProvinceResponse[]> => {
  const data = await http.get<GhnProvinceResponse[]>(
    `${BASE_URL}/provinces`,
  );

  return data
    .filter(item =>
      Number.isInteger(item.ProvinceID) &&
      item.ProvinceID > 0 &&
      typeof item.ProvinceName === 'string' &&
      item.ProvinceName.trim() !== '' &&
      !/^test\b/i.test(item.ProvinceName.trim()),
    )
    .map(item => ({
      provinceId: item.ProvinceID,
      provinceName: item.ProvinceName,
    }))
    .sort((a, b) =>
      a.provinceName.localeCompare(b.provinceName, 'vi'),
    );
},

  // Lấy danh sách quận/huyện theo tỉnh.
 getDistricts: (provinceId: number) =>
  http.get<DistrictResponse[]>(
    `${BASE_URL}/districts?provinceId=${provinceId}`,
  ),


  // Lấy danh sách phường/xã theo huyện.
getWards: (districtId: number) =>
  http.get<WardResponse[]>(
    `${BASE_URL}/wards?districtId=${districtId}`,
  ),
};