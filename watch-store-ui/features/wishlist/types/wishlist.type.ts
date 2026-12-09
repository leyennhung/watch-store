import type { ProductStatus } from '@/features/products/types/product.type';

export interface WishlistItem {
  productId: number;
  name: string;
  slug: string | null;
  brandName: string;
  status: ProductStatus;
  imageUrl: string | null;
  price: number | null;
  inStock: boolean;
}
