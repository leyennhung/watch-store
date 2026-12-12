import 'server-only';

import type { ProductDetail, ProductListItem, ProductListParams } from '../../types/product.type';
import { getProducts } from './product.server.service';

const suggestionLimit = 4;
const candidatePageSize = 24;

function sellingPrice({ minOriginalPrice, minSalePrice }: ProductDetail | ProductListItem) {
  if (minSalePrice != null && minSalePrice > 0 && (minOriginalPrice == null || minSalePrice < minOriginalPrice)) {
    return minSalePrice;
  }
  return minOriginalPrice;
}

async function loadCandidates(filters: ProductListParams[]) {
  const results = await Promise.allSettled(filters.map(filter => getProducts({ ...filter, size: candidatePageSize })));
  return results.flatMap(result => result.status === 'fulfilled' ? result.value.data : []);
}

export async function getRelatedProducts(product: ProductDetail): Promise<ProductListItem[]> {
  const selected = new Map<number, ProductListItem>();
  const referencePrice = sellingPrice(product);

  function priceDistance(item: ProductListItem) {
    const price = sellingPrice(item);
    return referencePrice != null && price != null ? Math.abs(price - referencePrice) : Number.MAX_VALUE;
  }

  function addCandidates(candidates: ProductListItem[]) {
    const unique = new Map<number, ProductListItem>();
    for (const item of candidates) {
      if (item.id === product.id || item.slug === product.slug || selected.has(item.id)) continue;
      if (item.status === 'ACTIVE' || item.status === 'OUT_OF_STOCK') unique.set(item.id, item);
    }

    const ranked = [...unique.values()].sort((a, b) =>
      Number(a.status === 'OUT_OF_STOCK') - Number(b.status === 'OUT_OF_STOCK')
      || priceDistance(a) - priceDistance(b)
      || a.id - b.id
    );
    for (const item of ranked.slice(0, suggestionLimit - selected.size)) {
      selected.set(item.id, item);
    }
  }

  if (product.collection) {
    addCandidates(await loadCandidates([{ collectionId: product.collection.id }]));
  }

  const categoryIds = [...new Set(product.categories?.map(category => category.id) ?? [])];
  if (selected.size < suggestionLimit && categoryIds.length > 0) {
    addCandidates(await loadCandidates(categoryIds.map(categoryId => ({ categoryId, inStock: true }))));
    if (selected.size < suggestionLimit) {
      addCandidates(await loadCandidates(categoryIds.map(categoryId => ({ categoryId }))));
    }
  }

  return [...selected.values()];
}
