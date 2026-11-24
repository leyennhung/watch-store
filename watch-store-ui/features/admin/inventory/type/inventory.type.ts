export interface InventoryProduct {
  id: number;
  name: string;
  slug: string;
  brandName: string;
  brandSlug: string;
  categoryName: string | null;
  categorySlug: string | null;
  imageUrl: string | null;
  minOriginalPrice: number | null;
  minSalePrice: number | null;
  status: string;
  totalVariants: number;
  totalStock: number;
  totalReserved: number;
  totalAvailable: number;
}

export interface InventoryProductDetail {
  productId: number;
  productName: string;
  totalStock: number;
  totalReserved: number;
  totalAvailable: number;
  variants: InventoryVariant[];
}

export interface InventoryVariant {
  variantId: number;
  sku: string;
  originalPrice: number;
  salePrice: number | null;
  stockQuantity: number;
  reservedQuantity: number;
  availableQuantity: number;
  status: string;
  attributes: VariantAttribute[];
}

export interface VariantAttribute {
  // Điều chỉnh theo VariantAttributeResponse thực tế
  attributeName: string;
  attributeValue: string;
}

export interface InventoryTransaction {
  id: number;
  variantId: number;
  sku: string;
  type: "IMPORT" | "SALE" | "RETURN" | "ADJUSTMENT" | "DAMAGED";
  quantity: number;
  reason: string | null;
  createdBy: number | null;
  createdAt: string;
}

export interface PageResponse<T> {
  data: T[];
  page: number;
  size: number;
  totalElements: number;
}

export interface StockReceiptRequest {
  note?: string;
  variants: {
    variantId: number;
    serialNumbers: string[];
  }[];
}