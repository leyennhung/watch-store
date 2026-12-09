import type { AdminProductDetail, ProductFormValues } from '@/features/products/types/product-admin.type';

function keyFor(attributes: { attributeId: number; attributeValueId: number }[]) {
  return [...attributes].sort((a, b) => a.attributeId - b.attributeId).map(a => `${a.attributeId}:${a.attributeValueId}`).join('|');
}

export function mapProductDetailToForm(product: AdminProductDetail): ProductFormValues {
  const variants = product.variants.map(v => {
    const attributes = v.attributes.map(a => ({ attributeId: a.attributeId, attributeValueId: a.attributeValueId }));
    return {
      id: v.id,
      sku: v.sku,
      combinationKey: keyFor(attributes),
      originalPrice: v.originalPrice,
      salePrice: v.salePrice,
      status: v.status,
      attributes,
    };
  });

  const indexByVariantId = new Map(variants.map((v, index) => [v.id, index]));
  const imagesById = new Map<number, (typeof product.images)[number]>();
  for (const image of product.images ?? []) imagesById.set(image.id, image);
  for (const variant of product.variants) {
    for (const image of variant.images ?? []) {
      if (!imagesById.has(image.id)) imagesById.set(image.id, image);
    }
  }
  const images = [...imagesById.values()].sort((a, b) => a.sortOrder - b.sortOrder).map(img => {
    const index = img.variantId == null ? null : indexByVariantId.get(img.variantId);
    if (img.variantId != null && index === undefined) {
      throw new Error(`Ảnh ID ${img.id} tham chiếu Variant không có trong response quản trị.`);
    }
    if (!img.type) throw new Error(`Ảnh ID ${img.id} thiếu loại ảnh (type).`);
    return {
      id: img.id,
      url: img.url,
      publicId: img.publicId ?? '',
      type: img.type,
      sortOrder: img.sortOrder,
      variantIndex: index ?? null,
    };
  });

  return {
    name: product.name,
    slug: product.slug,
    brandId: product.brand.id,
    collectionId: product.collection?.id ?? null,
    movementId: product.movement?.id ?? null,
    gender: product.gender,
    shortDescription: product.shortDescription ?? '',
    description: product.description ?? '',
    status: product.status,
    categoryIds: product.categories.map(c => c.id),
    variantAttributeIds: product.variantAttributes.map(a => a.id),
    variants,
    images,
    specifications: product.specifications.map(s => ({
      name: s.name,
      unit: s.unit,
      dataType: s.dataType,
      valueText: s.valueText,
      valueNumber: s.valueNumber,
    })),
    warranty: product.warranty ? {
      duration: product.warranty.duration,
      unit: product.warranty.unit,
      description: product.warranty.description,
    } : null,
  };
}

export function getSelectedValues(variants: ProductFormValues['variants']): Record<number, number[]> {
  const values: Record<number, number[]> = {};
  for (const variant of variants) {
    for (const attr of variant.attributes) {
      values[attr.attributeId] = [...new Set([...(values[attr.attributeId] ?? []), attr.attributeValueId])];
    }
  }
  return values;
}
