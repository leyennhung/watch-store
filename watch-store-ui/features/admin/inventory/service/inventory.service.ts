import { http } from "@/lib/http/http-client";
import type {InventoryProduct, InventoryProductDetail, PageResponse, StockReceiptRequest,} from "@/features/admin/inventory/type/inventory.type";

//  Lấy danh sách sản phẩm trong kho
export const getInventoryProducts = (page = 0, size = 20): Promise<PageResponse<InventoryProduct>> => {
  return http.get<PageResponse<InventoryProduct>>(
    `/inventory/products?page=${page}&size=${size}`
  );
};


//  Lấy chi tiết tồn kho theo sản phẩm
export const getProductInventory = (productId: number): Promise<InventoryProductDetail> => {
  return http.get<InventoryProductDetail>(
    `/inventory/products/${productId}/variants`
  );
};

// Nhập kho
export const receiveStock = (request: StockReceiptRequest): Promise<void> => {
  return http.post<void>("/inventory/receipts", request);
};