
export type InventoryStockStatus = 'OK' | 'LOW' | 'OUT';

export interface InventoryCategory {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  status: string | null;
  parentId: number | null;
  children: InventoryCategory[] | null;
}

export interface InventoryVariantAttribute {
  attributeName: string;
  attributeValue: string;
}

export interface InventoryProduct {
  id: number;
  name: string;
  slug: string;

  brandName: string | null;
  brandSlug: string | null;
  categories: InventoryCategory[];

  collectionName: string | null;
  movementName: string | null;
  imageUrl: string | null;

  minOriginalPrice: number | null;
  minSalePrice: number | null;

  status: string | null;

  totalVariants: number;
  totalStock: number;
  totalReserved: number;
  totalAvailable: number;

  lowStockVariants: number;
  outOfStockVariants: number;

  stockStatus: InventoryStockStatus;
}

export interface InventoryVariant {
  variantId: number;
  productId: number;

  sku: string;
  variantName: string;
  imageUrl: string | null;

  attributes: InventoryVariantAttribute[];

  originalPrice: number | null;
  salePrice: number | null;
  averageCost: number | null;

  stockQuantity: number;
  reservedQuantity: number;
  availableQuantity: number;

  minStock: number;
  location: string | null;

  stockStatus: InventoryStockStatus;
}

export interface InventoryPageResponse<T> {
  data: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export interface InventoryListParams {
  keyword?: string;
  page?: number;
  size?: number;
}

export type InventoryProductListResponse =
  InventoryPageResponse<InventoryProduct>;

export type InventoryVariantListResponse =
  InventoryPageResponse<InventoryVariant>;
