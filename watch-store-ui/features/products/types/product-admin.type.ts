
import type {
    BrandStatus,
  Gender,
  ImageType,
  MovementType,
  ProductDetail,
  ProductListItem,
  ProductListResponse,
  ProductSort,
  ProductStatus,
  WarrantyUnit,
} from "./product.type";

export type AdminProductListItem = ProductListItem;

export type AdminProductListResponse = ProductListResponse;

export type AdminProductDetail = ProductDetail;

export interface AdminProductListParams {
  page?: number;
  size?: number;
  sort?: ProductSort;
  keyword?: string;
  status?: ProductStatus;
  brandId?: number;
  categoryId?: number;
  collectionId?: number;
  movementId?: number;
  movementType?: string;
  minPrice?: number;
  maxPrice?: number;
  discount?: boolean;
  inStock?: boolean;
}

export interface BrandRequest {
  name: string;
  slug: string;
  country?: string | null;
  logo?: string | null;
  description?: string | null;
  status?: BrandStatus | null;
}

// Varian Request
export interface AdminVariantAttributeRequest {
  attributeId: number;
  attributeValueId: number;
}

export interface AdminProductVariantRequest {
  sku: string;
  combinationKey: string;
  originalPrice: number;
  salePrice?: number | null;
  status?: ProductStatus;
  attributes: AdminVariantAttributeRequest[];
}

// Image Request
export interface AdminProductImageRequest {
  url: string;
  publicId: string;
  type: ImageType;
  sortOrder: number;
  variantIndex?: number | null;
}

// Specification request
export interface AdminProductSpecificationRequest {
  name: string;
  unit?: string | null;
  dataType: 'TEXT' | 'NUMBER';
  valueText?: string | null;
  valueNumber?: number | null;
}


//  warranty request
export interface AdminProductWarrantyRequest {
  duration: number;
  unit: WarrantyUnit;
  description?: string | null;
}


// CREATE request
export interface AdminProductCreateRequest {
  name: string;
  slug: string;
  brandId: number;
  collectionId?: number | null;
  movementId?: number | null;
  gender?: Gender | null;
  shortDescription?: string | null;
  description?: string | null;
  status?: ProductStatus;
  categoryIds: number[];
  variantAttributeIds: number[];
  variants: AdminProductVariantRequest[];
  images?: AdminProductImageRequest[];
  specifications?: AdminProductSpecificationRequest[];
  warranty?: AdminProductWarrantyRequest | null;
}

export type ProductStatsResponse = {
  total: number;
  active: number;
  inactive: number;
  draft: number;
  outOfStock: number;
};

// Attribute
export interface AdminAttributeValue {
  id: number;
  value: string;
  colorCode?: string | null;
}

export interface AdminAttribute {
  id: number;
  name: string;
  values: AdminAttributeValue[];
}

export interface AdminAttributeValueCreateRequest {
  value: string;
  colorCode?: string | null;
}

export interface AdminAttributeCreateRequest {
  name: string;
}

export type CollectionStatus = 'ACTIVE' | 'INACTIVE';

export interface AdminCollection {
  id: number;
  brandId: number;
  brandName: string;
  name: string;
  slug: string;
  description: string | null;
  image: string | null;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface AdminCollectionRequest {
  brandId: number;
  name: string;
  slug: string;
  description?: string | null;
  image?: string | null;
  status?: CollectionStatus | null;
}

export type CategoryStatus = 'ACTIVE' | 'INACTIVE';

export interface AdminCategory {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  status: string;
  parentId: number | null;
  children: AdminCategory[] | null;
}

export interface AdminCategoryRequest {
  name?: string | null;
  slug?: string | null;
  description?: string | null;
  status?: CategoryStatus | null;
  parentId?: number | null;
}

export interface BrandRequest {
  name: string;
  slug: string;
  country?: string | null;
  logo?: string | null;
  description?: string | null;
  status?: BrandStatus | null;
}


export interface AdminMovement {
  id: number;
  name: string;
  type: MovementType;
  manufacturer: string | null;
  powerReserve: number | null;
  jewelCount: number | null;
  frequency: number | null;
  description: string | null;
}

export interface MovementRequest {
  name: string;
  type: MovementType;
  manufacturer?: string | null;
  powerReserve?: number | null;
  jewelCount?: number | null;
  frequency?: number | null;
  description?: string | null;
}

// Variant dùng cho Update
export type AdminProductVariantUpdateRequest =
  AdminProductVariantRequest & {
    id?: number | null;
  };

export type AdminProductImageUpdateRequest =
  AdminProductImageRequest & {
    id?: number | null;
  };

export type AdminProductUpdateRequest = Omit<
  AdminProductCreateRequest,
  'variants' | 'images' | 'specifications' | 'warranty'
> & {
  variants: AdminProductVariantUpdateRequest[];
  images?: AdminProductImageUpdateRequest[] | null;
  specifications?: AdminProductSpecificationRequest[] | null;
  warranty?: AdminProductCreateRequest['warranty'] | null;
};

export type ProductFormValues = Omit<
  AdminProductCreateRequest,
  'variants' | 'images'
> & {
  variants: AdminProductVariantUpdateRequest[];
  images: AdminProductImageUpdateRequest[];
};

export type ProductFormMode = 'create' | 'edit';

// Cloudinary
export interface AdminMediaUploadResponse {
  url: string;
  fileName: string;
  publicId: string;
}
