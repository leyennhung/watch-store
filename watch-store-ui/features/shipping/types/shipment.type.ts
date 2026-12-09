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

// Thao tác vận đơn chưa xác định được kết quả.
export type ShipmentPendingOperation = 'CREATE' | 'CANCEL';

// Phương án xử lý đối soát thủ công.
export type ShipmentReconciliationResolution =
  | 'LINK_EXISTING'
  | 'CONFIRM_NOT_CREATED';

// Request tạo vận đơn.
export interface ShipmentCreateRequest {
  requiredNote?: ShipmentRequiredNote;
  note?: string | null;
}

// Request xử lý đối soát thủ công trên GHN Sandbox.
export interface ShipmentReconciliationRequest {
  resolution: ShipmentReconciliationResolution;
  trackingCode?: string;
  reason: string;
  verifiedInSandbox: boolean;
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

  // Thông tin thao tác tạo/hủy đang chờ xác minh.
  pendingOperation?: ShipmentPendingOperation | null;
  operationStartedAt?: string | null;

  // Thông tin theo dõi quá trình đối soát tự động.
  reconciliationAttempts: number;
  consecutiveNotFound: number;
  lastReconciliationAt?: string | null;
  nextReconciliationAt?: string | null;
  lastReconciliationError?: string | null;
  manualReviewRequired: boolean;

  // Thông tin xử lý đối soát thủ công.
  reconciliationNote?: string | null;
  reconciliationResolvedBy?: string | null;
  reconciliationResolvedAt?: string | null;

  lastSyncedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}