// Đơn vị cung cấp dịch vụ vận chuyển.
export type ShippingProvider = 'GHN';

// Trạng thái vòng đời của vận đơn.
export type ShipmentStatus =
  | 'PENDING'
  | 'CREATING'
  | 'CREATE_FAILED'
  | 'RECONCILIATION_REQUIRED'
  | 'CREATED'
  | 'PICKING_UP'
  | 'PICKED_UP'
  | 'IN_TRANSIT'
  | 'DELIVERING'
  | 'DELIVERED'
  | 'DELIVERY_FAILED'
  | 'RETURNING'
  | 'RETURNED'
  | 'CANCELLING'
  | 'CANCELLED';

// Chính sách cho phép khách hàng kiểm tra hàng của GHN.
export type ShipmentRequiredNote =
  | 'CHOTHUHANG'
  | 'CHOXEMHANGKHONGTHU'
  | 'KHONGCHOXEMHANG';

// Request tạo vận đơn.
export interface ShipmentCreateRequest {
  requiredNote?: ShipmentRequiredNote;
  note?: string | null;
}

// Thông tin vận đơn rút gọn trong chi tiết đơn hàng.
export interface OrderShipmentResponse {
  shipmentId: string;
  provider: ShippingProvider;
  status: ShipmentStatus;

  trackingCode?: string | null;

  expectedDeliveryAt?: string | null;
  pickedUpAt?: string | null;
  deliveredAt?: string | null;
  returnedAt?: string | null;
  cancelledAt?: string | null;
}

// Thông tin đầy đủ của vận đơn dành cho Admin/Staff.
export interface ShipmentActionResponse extends OrderShipmentResponse {
  orderId: string;

  clientOrderCode: string;
  providerStatus?: string | null;

  serviceId: number;
  serviceTypeId?: number | null;

  shippingFee: number;
  codAmount: number;
  insuranceValue: number;

  weight: number;
  length: number;
  width: number;
  height: number;

  reconciliationRequired: boolean;
  failureReason?: string | null;

  lastSyncedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}