export type Gender = 'MEN' | 'WOMEN' | 'UNISEX';

export type ProductStatus =
  | 'ACTIVE'
  | 'INACTIVE'
  | 'DRAFT'
  | 'OUT_OF_STOCK';

export type ProductSort = "default" |"newest" | "price-asc" | "price-desc" | "name-asc";

export type ViewMode = "grid" | "list";

export type ImageType = 'MAIN' | 'DETAIL';

export type WarrantyUnit = 'MONTH' | 'YEAR';

export type SpecificationDataType = 'TEXT' | 'NUMBER';

export type BrandStatus = 'ACTIVE' | 'INACTIVE';

export interface Brand {
  id: number;
  name: string;
  slug: string;
  logo?: string;
  country?: string;
  description?: string;
  status: string;
}

export interface ProductCollection {
  id: number;
  name: string;
  slug: string;
  image: string | null;
}

export type MovementType =
  | 'QUARTZ'
  | 'SOLAR'
  | 'AUTOMATIC'
  | 'MANUAL'
  | 'KINETIC'
  | 'SPRING_DRIVE';

export interface Movement {
  id: number;
  name: string;
  type: MovementType;
  manufacturer: string | null;
  powerReserve: number | null;
  jewelCount: number | null;
  frequency: number | null;
  description: string | null;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  description?: string;
  parentId?: number;
  children?: Category[];
}

export interface ProductAttribute {
  id: number;
  name: string;
}

export interface ProductImage {
  id: number;
  url: string;
  publicId: string | null;
  productId?: string | null;
  variantId: number | null;
  type: ImageType | null;
  sortOrder: number;
}

export interface VariantAttributeValue {
  id?: number;
  attributeId: number;
  attributeName: string;
  attributeValueId: number;
  value: string;
  colorCode: string | null;
}

export interface ProductVariant {
  id: number;
  sku: string;
  combinationKey: string;
  originalPrice: number;
  salePrice: number | null;
  stockQuantity: number;
  reservedQuantity: number;
  availableQuantity: number;
  status: ProductStatus;
  attributes: VariantAttributeValue[];
  images: ProductImage[];
}

export interface Specification {
  id: number;
  name: string;
  dataType: SpecificationDataType;
  unit: string | null;
  valueText: string | null;
  valueNumber: number | null;
}

export interface WarrantyPolicy {
  duration: number;
  unit: WarrantyUnit;
  description: string | null;
}

export interface ProductDetail {
  id: number;
  name: string;
  slug: string;
  brand: Brand;
  collection: ProductCollection | null;
  movement: Movement | null;
  gender: Gender;
  shortDescription: string | null;
  description: string | null;
  status: ProductStatus;
  categories: Category[];
  variantAttributes: ProductAttribute[];
  variants: ProductVariant[];
  images: ProductImage[];
  warranty: WarrantyPolicy | null;
  specifications: Specification[];
  minOriginalPrice: number;
  minSalePrice: number | null;
}

// Card Item
export interface ProductListItem {
  id: number;
  name: string;
  slug: string;
  brandName: string | null;
  brandSlug: string | null;
  categoryName: string | null;
  categorySlug: string | null;
  mainImageUrl: string | null;
  minOriginalPrice: number | null;
  minSalePrice: number | null;
  status: ProductStatus;
}

// List page
export interface ProductListResponse {
  data: ProductListItem[];
  page: number;
  size: number;
  totalElements: number;
}

export interface ProductListParams extends Partial<ProductFilters> {
  collectionId?: number;
  page?: number;
  size?: number;
}

// Filter
export interface ProductFilters {
  keyword: string;
  categoryId?: number;
  brandId?: number;
  movementType?: string;
  minPrice?: number;
  maxPrice?: number;
  discount: boolean;
  inStock: boolean;
  sort: ProductSort;
}
export interface FilterOption {
  id: number;
  name: string;
}

export interface ProductFilterOptions {
  categories: FilterOption[];
  brands: FilterOption[];
  movements: Movement[];
}

export const DEFAULT_FILTERS: ProductFilters = {
  keyword: "",
  discount: false,
  inStock: false,
  sort: "default",
};
export type ReviewRating = 1 | 2 | 3 | 4 | 5;

export interface ProductReview {
  reviewId: number;
  authorName: string;
  rating: ReviewRating;
  comment: string;
  createdAt: string;
}

export interface ProductReviewPage {
  data: ProductReview[];
  page: number;
  size: number;
  totalElements: number;
  totalReviews: number;
  averageRating: number;
}
