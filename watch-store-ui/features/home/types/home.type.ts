export interface ProductHomeResponse {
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
export type ProductStatus =
  | 'ACTIVE'
  | 'INACTIVE'
  | 'DRAFT'
  | 'OUT_OF_STOCK';
  
export interface BrandHomeResponse {
  id: number;
  name: string;
  slug: string;
  logo?: string;
  country?: string;
  description?: string;
  status: string;
}

export interface CategoryHomeResponse {
  id: number;
  name: string;
  slug: string;
  description?: string;
  parentId?: number;
  children?: CategoryHomeResponse[];
}