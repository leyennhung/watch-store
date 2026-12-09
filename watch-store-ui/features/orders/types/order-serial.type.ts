export type SerialNumberStatus =
  | 'IN_STOCK'
  | 'RESERVED'
  | 'SOLD'
  | 'RETURNED'
  | 'WARRANTY'
  | 'REPAIR'
  | 'DAMAGED';

  // Kết quả kiểm nhận serial khi hoàn hàng.
export type ReturnDisposition =
  | 'RESTOCK'
  | 'DAMAGED'
  | 'REPAIR';

// Thông tin một serial.
export type OrderSerialResponse = {
  serialId: number;
  serialNumber: string;
  status: SerialNumberStatus;
  warrantyStartDate?: string | null;
  warrantyEndDate?: string | null;
  returnDisposition?: ReturnDisposition | null;
  warrantyRevokedAt?: string | null;
};

// Thông tin phân bổ serial của một dòng sản phẩm.
export type OrderItemSerialResponse = {
  orderId: string;
  orderItemId: number;
  variantId: number;
  quantity: number;
  assignedQuantity: number;
  remainingQuantity: number;
  serials: OrderSerialResponse[];
};

// Request gán một hoặc nhiều serial.
export type OrderSerialAssignRequest = {
  serialIds: number[];
};

// Tham số tìm kiếm và phân trang serial.
export type OrderSerialFilterParams = {
  q?: string;
  page?: number;
  size?: number;
};