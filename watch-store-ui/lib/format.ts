import type { Money, Product } from '@/types/watch';

const vnd = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 });
export const formatVND = (v: Money) => vnd.format(Number(v)); // 720000000 -> "720.000.000 ₫"

export const availableQty = (p: Product) => p.stock_quantity - p.reserved_quantity;
export const discountPercent = (p: Product) =>
  p.sale_price ? Math.round((1 - Number(p.sale_price) / Number(p.original_price)) * 100) : 0;
export const mainImage = (p: Product) =>
  p.images?.find((i) => i.type === 'MAIN')?.url ?? p.images?.[0]?.url ?? '';