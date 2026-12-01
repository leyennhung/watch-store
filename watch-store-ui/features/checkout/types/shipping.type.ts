
export interface GhnProvinceResponse {
  ProvinceID: number;
  ProvinceName: string;
}

export interface GhnDistrictResponse {
  DistrictID: number;
  ProvinceID: number;
  DistrictName: string;
  IsEnable?: number | null;
  Status?: number | null;
  SupportType?: number | null;
}

export interface GhnWardResponse {
  WardCode: string;
  DistrictID: number;
  WardName: string;
  IsEnable?: number | null;
  Status?: number | null;
  SupportType?: number | null;
}

// chuẩn hoá cho fe
export interface ProvinceResponse {
  provinceId: number;
  provinceName: string;
}

export interface DistrictResponse {
  districtId: number;
  provinceId: number;
  districtName: string;
  isEnable?: number | null;
  status?: number | null;
  supportType?: number | null;
}

export interface WardResponse {
  wardCode: string;
  districtId: number;
  wardName: string;
  isEnable?: number | null;
  status?: number | null;
  supportType?: number | null;
}


export interface ShippingAddressRequest {
  recipientName: string;
  recipientPhone: string;
  recipientEmail?: string | null;

  provinceId: number;
  districtId: number;
  wardCode: string;

  addressDetail: string;
}


export interface ShippingOptionsRequest {
  cartItemIds: number[];
  address: ShippingAddressRequest;
}

export interface ShippingOptionResponse {
  serviceId: number;
  serviceName: string;
  fee: number;
  estimatedDeliveryTime: string | null;
}