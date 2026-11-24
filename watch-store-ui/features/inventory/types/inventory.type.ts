export type StockStatus = 'OK' | 'LOW' | 'OUT';
export type ReceiptStatus = 'PENDING' | 'COMPLETED' | 'CANCELLED';

export interface InventoryRow {
  variantId: number;
  productId: number;
  productName: string;
  productSlug: string;
  sku: string;
  variantName: string;
  imageUrl: string | null;
  brandName: string | null;
  collectionName: string | null;
  movementName: string | null;
  stock: {
    total: number;
    available: number;
    reserved: number;
    minStock: number;
    status: StockStatus;
  };
  costPrice: number;
  sellingPrice: number;
  location: string | null;
}

export interface CreateReceiptRequest {
  supplierId: number;
  reference?: string;
  note?: string;
  lines: {
    variantId: number;
    quantity: number;
    unitCost: number;
    serials: string[];
  }[];
}

export interface InventoryReceipt {
  id: number;
  receiptCode: string;
  status: ReceiptStatus;
  supplierName: string;
  reference: string | null;
  totalLines: number;
  totalQuantity: number;
  totalCost: number;
  createdAt: string;
  createdBy: string;
  completedAt: string | null;
}