import type { Product } from '@/types/watch';
import { availableQty } from './format';

export type Filters = {
  q: string;
  features: string[];
  materials: string[];
  sizes: number[];
  strap: string;
  min: number;
  max: number;
  stock: string[];
  minWater: number;
  maxThick: number; // 0 = không giới hạn
};

// DB chưa có cột "tính năng" => suy ra từ tên / mô tả / danh mục. Nên thêm bảng product_features về sau.
export const FEATURES = [
  { id: 'tourbillon', label: 'Cơ chế Tourbillon', re: /tourbillon/i },
  { id: 'skeleton', label: 'Mặt số lộ cơ Skeleton', re: /squelette|skeleton|lộ cơ/i },
  { id: 'chronograph', label: 'Bấm giờ thể thao Chronograph', re: /chronograph/i },
  { id: 'moonphase', label: 'Moonphase thiên văn', re: /moonphase|monophase/i },
  { id: 'perpetual', label: 'Lịch vạn niên', re: /vạn niên|perpetual/i },
  { id: 'gmt', label: 'Giờ thế giới GMT', re: /\bgmt\b|giờ thế giới/i },
];
export const MATERIALS = [
  { id: 'steel', label: 'Thép 316L', re: /thép/i },
  { id: 'titanium', label: 'Titanium Grade 5', re: /titan/i },
  { id: 'rose', label: 'Vàng hồng 18K', re: /vàng hồng/i },
  { id: 'ceramic', label: 'Gốm Ceramic', re: /gốm|ceramic/i },
  { id: 'platinum', label: 'Bạch kim (Platinum)', re: /bạch kim|platin/i },
];
export const STRAPS = [
  { id: 'all', label: 'Tất cả', re: /.*/ },
  { id: 'leather', label: 'Dây da', re: /^da\b|leather/i },
  { id: 'metal', label: 'Dây kim loại thép không gỉ', re: /kim loại|thép|metal/i },
  { id: 'rubber', label: 'Dây cao su cao cấp', re: /cao su|rubber/i },
];
export const STOCKS = [
  { id: 'in', label: 'Có sẵn tại cửa hàng' },
  { id: 'limited', label: 'Sắp hết hàng (còn ≤ 2)' },
  { id: 'out', label: 'Tạm hết hàng' },
];
export const SORTS = [
  { id: 'newest', label: 'Mới nhất' },
  { id: 'price-asc', label: 'Giá tăng dần' },
  { id: 'price-desc', label: 'Giá giảm dần' },
  { id: 'name', label: 'Tên A–Z' },
];

export const norm = (s: string) =>
  s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').toLowerCase();

export const priceOf = (p: Product) => Number(p.sale_price ?? p.original_price);
const featureText = (p: Product) =>
  [p.name, p.description, p.categories?.map((c) => c.name).join(' ')].join(' ');
const haystack = (p: Product) =>
  norm(
    [p.name, p.sku, p.description, p.brand?.name, p.collection?.name, p.movement?.name,
     p.specification?.case_material, p.specification?.dial_color, p.specification?.strap_material,
     p.specification?.crystal].filter(Boolean).join(' '),
  );

export const featuresOf = (p: Product) => FEATURES.filter((f) => f.re.test(featureText(p))).map((f) => f.id);
export const materialOf = (p: Product) => MATERIALS.find((m) => m.re.test(p.specification?.case_material ?? ''))?.id;
export const sizeOf = (p: Product) => Math.round(Number(p.specification?.case_diameter_mm ?? 0));
const stockOf = (p: Product) => {
  const a = availableQty(p);
  return a <= 0 || p.status === 'OUT_OF_STOCK' ? ['out'] : a <= 2 ? ['in', 'limited'] : ['in'];
};

export function bounds(products: Product[]) {
  const prices = products.map(priceOf);
  const step = 10_000_000;
  return {
    min: Math.floor(Math.min(...prices) / step) * step,
    max: Math.ceil(Math.max(...prices) / step) * step,
    sizes: [...new Set(products.map(sizeOf).filter(Boolean))].sort((a, b) => a - b),
  };
}

export const defaultFilters = (b: { min: number; max: number }, q = ''): Filters => ({
  q, features: [], materials: [], sizes: [], strap: 'all', min: b.min, max: b.max, stock: [], minWater: 0, maxThick: 0,
});

export function matches(p: Product, f: Filters) {
  const tokens = norm(f.q).split(/\s+/).filter(Boolean);
  if (tokens.length && !tokens.every((t) => haystack(p).includes(t))) return false;
  if (f.features.length && !f.features.every((id) => featuresOf(p).includes(id))) return false;
  if (f.materials.length && !f.materials.includes(materialOf(p) ?? '')) return false;
  if (f.sizes.length && !f.sizes.includes(sizeOf(p))) return false;
  const strap = STRAPS.find((s) => s.id === f.strap);
  if (strap && f.strap !== 'all' && !strap.re.test(p.specification?.strap_material ?? '')) return false;
  const price = priceOf(p);
  if (price < f.min || price > f.max) return false;
  if (f.stock.length && !f.stock.some((s) => stockOf(p).includes(s))) return false;
  if (f.minWater && Number(p.specification?.water_resistance ?? 0) < f.minWater) return false;
  if (f.maxThick && Number(p.specification?.case_thickness_mm ?? 99) > f.maxThick) return false;
  return true;
}

export function sortProducts(list: Product[], sort: string) {
  const a = [...list];
  if (sort === 'price-asc') return a.sort((x, y) => priceOf(x) - priceOf(y));
  if (sort === 'price-desc') return a.sort((x, y) => priceOf(y) - priceOf(x));
  if (sort === 'name') return a.sort((x, y) => x.name.localeCompare(y.name, 'vi'));
  return a.sort((x, y) => y.updated_at.localeCompare(x.updated_at));
}

export const toggle = <T,>(arr: T[], v: T) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);