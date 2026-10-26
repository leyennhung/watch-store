import data from '@/data/products.json';
import type { Product } from '@/types/watch';

export const allProducts = data as unknown as Product[];
export const getProduct = (slug: string) => allProducts.find((p) => p.slug === slug);
export const getRelated = (p: Product, n = 3) =>
  allProducts
    .filter((x) => x.id !== p.id)
    .sort((a, b) => Number(b.collection_id === p.collection_id) - Number(a.collection_id === p.collection_id))
    .slice(0, n);

export const movementTypeLabel: Record<string, string> = {
  AUTOMATIC: 'Tự động lên cót',
  MANUAL: 'Lên cót tay',
  QUARTZ: 'Quartz',
  SOLAR: 'Năng lượng mặt trời',
  KINETIC: 'Kinetic',
  SPRING_DRIVE: 'Spring Drive',
};
export const genderLabel = { MEN: 'Nam', WOMEN: 'Nữ', UNISEX: 'Unisex' } as const;
export const unitLabel = { METER: 'm', BAR: 'bar', ATM: 'ATM' } as const;