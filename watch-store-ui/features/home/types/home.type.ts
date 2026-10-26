export interface ProductHomeResponse {
  id: number;
  name: string;
  slug: string;
  brandName?: string;
  brandSlug?: string;
  mainImageUrl?: string;
  minOriginalPrice: number;
  minSalePrice?: number;
  status: string;
}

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