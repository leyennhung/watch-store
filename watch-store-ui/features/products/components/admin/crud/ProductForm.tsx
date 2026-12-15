'use client';

import AdminPageTitle from '@/components/admin/AdminPageTitle';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState, type FormEvent } from 'react';
import { adminProductService } from '@/features/products/services/products/admin-product.service';
import { attributeService } from '@/features/products/services/attributes/attribute.service';
import { categoryService } from '@/features/categories/services/category.service';
import { collectionService } from '@/features/collection/services/collection.service';
import { movementService } from '@/features/movement/services/movement.service';
import type {
  AdminAttribute,
  AdminProductCreateRequest, AdminProductDetail, AdminProductUpdateRequest,
  AdminProductImageUpdateRequest, AdminProductVariantUpdateRequest,
  AdminProductVariantRequest, ProductFormValues,
} from '@/features/products/types/product-admin.type';
import SpecificationEditor from './SpecificationEditor';
import BasicInfoSection from './BasicInfoSection';
import AttributesVariantsSection from './AttributesVariantsSection';
import ProductImagesSection from './ProductImagesSection';
import ProductSidebar from './ProductSidebar';
import { getSelectedValues, mapProductDetailToForm } from '@/features/products/utils/product-form.mapper';
import { brandService } from '@/features/brand/services/brand.service';
import { Brand } from '@/features/brand/types/brand.type';
import { AdminMovement } from '@/features/movement/types/movement.type';
import { AdminCategory } from '@/features/categories/types/category.type';
import { AdminCollection } from '@/features/collection/types/collection.type';

const slugify = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const combinationKey = (attrs: AdminProductVariantRequest['attributes']) => [...attrs].sort((a, b) => a.attributeId - b.attributeId).map(a => `${a.attributeId}:${a.attributeValueId}`).join('|');
const message = (e: unknown) => e instanceof Error ? e.message : 'Đã xảy ra lỗi, vui lòng thử lại.';
const emptyVariant = (): AdminProductVariantUpdateRequest => ({ sku: '', combinationKey: '', originalPrice: 0, salePrice: null, status: 'ACTIVE', attributes: [] });
const initialForm = (): ProductFormValues => ({ name: '', slug: '', brandId: 0, collectionId: null, movementId: null, gender: null, shortDescription: '', description: '', status: 'DRAFT', categoryIds: [], variantAttributeIds: [], variants: [], images: [], specifications: Array.from({ length: 3 }, () => ({ name: '', dataType: 'TEXT' as const, valueText: '' })), warranty: null });

function flattenCategories(items: AdminCategory[]): AdminCategory[] {
  const result: AdminCategory[] = [];
  const visited = new Set<number>();
  const visit = (nodes: AdminCategory[]) => nodes.forEach(c => {
    if (visited.has(c.id)) return;
    visited.add(c.id);
    result.push(c);
    if (c.children?.length) visit(c.children);
  });
  visit(items);
  return result;
}

function generateSku(slug: string, attrs: AdminProductVariantRequest['attributes'], attributes: AdminAttribute[]) {
  const suffix = [...attrs].sort((a, b) => a.attributeId - b.attributeId).map(item => {
    const value = attributes.find(a => a.id === item.attributeId)?.values.find(v => v.id === item.attributeValueId);
    return value ? slugify(value.value) : String(item.attributeValueId);
  }).join('-');
  return `${slugify(slug)}-${suffix}`.toUpperCase();
}

type Props =
  | { mode: 'create'; productId?: never; initialData?: never }
  | { mode: 'edit'; productId: number; initialData: AdminProductDetail };

export default function ProductForm(props: Props) {
  const router = useRouter();
  const isEdit = props.mode === 'edit';
  const [form, setForm] = useState<ProductFormValues>(() => props.mode === 'edit' ? mapProductDetailToForm(props.initialData) : initialForm());
  const [brands, setBrands] = useState<Brand[]>([]);
  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [collections, setCollections] = useState<AdminCollection[]>([]);
  const [movements, setMovements] = useState<AdminMovement[]>([]);
  const [attributes, setAttributes] = useState<AdminAttribute[]>([]);
  const [newAttributeName, setNewAttributeName] = useState('');
  const [addingAttribute, setAddingAttribute] = useState(false);
  const [selectedValues, setSelectedValues] = useState<Record<number, number[]>>(() => getSelectedValues(form.variants));
  const [newValues, setNewValues] = useState<Record<number, string>>({});
  const [addingValue, setAddingValue] = useState<number | null>(null);
  const [variantsDirty, setVariantsDirty] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [slugTouched, setSlugTouched] = useState(isEdit);
  const patch = (value: Partial<ProductFormValues>) => setForm(prev => ({ ...prev, ...value }));

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [b, c, co, m, a] = await Promise.all([
          brandService.getAllBrands(), categoryService.getAllCategories(),
          collectionService.getAllCollections(), movementService.getAllMovements(),
          attributeService.getAttributes(),
        ]);
        if (!active) return;
        setBrands(b);
        setCategories(flattenCategories(c));
        setCollections(co);
        setMovements(m);
        setAttributes(a);
      } catch (e) {
        if (active) setError(message(e));
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => { active = false; };
  }, []);

  function toggleCategory(id: number) {
    if (busy) return;
    setForm(prev => ({ ...prev, categoryIds: prev.categoryIds.includes(id) ? prev.categoryIds.filter(x => x !== id) : [...prev.categoryIds, id] }));
  }

  async function addAttribute() {
    if (isEdit) return;
    const name = newAttributeName.trim().replace(/\s+/g, ' ');
    if (!name || addingAttribute || busy) return;
    const existing = attributes.find(a => a.name.trim().toLowerCase() === name.toLowerCase());
    if (existing) {
      setForm(prev => ({ ...prev, variantAttributeIds: prev.variantAttributeIds.includes(existing.id) ? prev.variantAttributeIds : [...prev.variantAttributeIds, existing.id] }));
      setNewAttributeName('');
      setVariantsDirty(true);
      setError('');
      return;
    }
    setAddingAttribute(true);
    setError('');
    try {
      const created = await attributeService.createAttribute({ name });
      setAttributes(prev => [...prev, { ...created, values: created.values ?? [] }]);
      setForm(prev => ({ ...prev, variantAttributeIds: prev.variantAttributeIds.includes(created.id) ? prev.variantAttributeIds : [...prev.variantAttributeIds, created.id] }));
      setNewAttributeName('');
      setVariantsDirty(true);
    } catch (e) {
      setError(message(e));
    } finally {
      setAddingAttribute(false);
    }
  }

  function toggleAttribute(id: number) {
    if (isEdit || busy) return;
    setForm(prev => ({ ...prev, variantAttributeIds: prev.variantAttributeIds.includes(id) ? prev.variantAttributeIds.filter(x => x !== id) : [...prev.variantAttributeIds, id] }));
    setSelectedValues(prev => { const next = { ...prev }; delete next[id]; return next; });
    setVariantsDirty(true);
  }

  function isExistingVariantValue(attributeId: number, valueId: number): boolean {
    return form.variants.some(v => v.id != null && v.attributes.some(a => a.attributeId === attributeId && a.attributeValueId === valueId));
  }

  function toggleValue(attributeId: number, valueId: number) {
    if (busy) return;
    if (isEdit && (selectedValues[attributeId] ?? []).includes(valueId) && isExistingVariantValue(attributeId, valueId)) {
      setError('Giá trị đang được phiên bản đã lưu sử dụng. Bạn có thể chuyển trạng thái phiên bản sang INACTIVE.');
      return;
    }
    setSelectedValues(prev => {
      const values = prev[attributeId] ?? [];
      return { ...prev, [attributeId]: values.includes(valueId) ? values.filter(x => x !== valueId) : [...values, valueId] };
    });
    setVariantsDirty(true);
  }

  async function addValue(attributeId: number) {
    const name = newValues[attributeId]?.trim();
    if (!name || addingValue !== null || busy) return;
    setAddingValue(attributeId);
    setError('');
    try {
      const value = await attributeService.addAttributeValue(attributeId, { value: name });
      setAttributes(prev => prev.map(a => a.id === attributeId ? { ...a, values: a.values.some(v => v.id === value.id) ? a.values : [...a.values, value] } : a));
      setSelectedValues(prev => ({ ...prev, [attributeId]: [...new Set([...(prev[attributeId] ?? []), value.id])] }));
      setNewValues(prev => ({ ...prev, [attributeId]: '' }));
      setVariantsDirty(true);
    } catch (e) {
      setError(message(e));
    } finally {
      setAddingValue(null);
    }
  }

  function generateVariants() {
    if (busy) return;
    const groups = form.variantAttributeIds.map(attributeId => (selectedValues[attributeId] ?? []).map(attributeValueId => ({ attributeId, attributeValueId })));
    if (!groups.length || groups.some(g => !g.length)) {
      setError('Vui lòng chọn giá trị cho từng thuộc tính.');
      return;
    }
    const combinations = groups.reduce<AdminProductVariantRequest['attributes'][]>(
      (result, group) => result.flatMap(items => group.map(item => [...items, item])),
      [[]],
    );
    setForm(prev => {
      const existingByKey = new Map(prev.variants.map(v => [v.combinationKey, v]));
      const generated: AdminProductVariantUpdateRequest[] = combinations.map(attrs => {
        const key = combinationKey(attrs);
        const existing = existingByKey.get(key);
        return existing ?? { ...emptyVariant(), sku: generateSku(prev.slug, attrs, attributes), combinationKey: key, attributes: attrs };
      });
      const generatedKeys = new Set(generated.map(v => v.combinationKey));
      const retained = isEdit ? prev.variants.filter(v => v.id != null && !generatedKeys.has(v.combinationKey)) : [];
      const variants = [...generated, ...retained];
      const indexByKey = new Map(variants.map((v, index) => [v.combinationKey, index]));
      const images = prev.images.map(img => {
        if (img.variantIndex == null) return img;
        const oldVariant = prev.variants[img.variantIndex];
        const newIndex = oldVariant ? indexByKey.get(oldVariant.combinationKey) : undefined;
        return { ...img, variantIndex: newIndex ?? null };
      });
      return { ...prev, variants, images };
    });
    setVariantsDirty(false);
    setError('');
  }

  function updateVariant(index: number, value: Partial<AdminProductVariantUpdateRequest>) {
    if (busy) return;
    setForm(prev => ({ ...prev, variants: prev.variants.map((v, i) => i === index ? { ...v, ...value } : v) }));
  }

  function removeVariant(index: number) {
    if (busy) return;
    setForm(prev => {
      const variant = prev.variants[index];
      if (!variant) return prev;
      if (variant.id != null) {
        return { ...prev, variants: prev.variants.map((v, i) => i === index ? { ...v, status: 'INACTIVE' } : v) };
      }
      return {
        ...prev,
        variants: prev.variants.filter((_, i) => i !== index),
        images: prev.images.map(img => img.variantIndex == null ? img : {
          ...img,
          variantIndex: img.variantIndex === index ? null : img.variantIndex > index ? img.variantIndex - 1 : img.variantIndex,
        }),
      };
    });
  }

  function updateImage(index: number, value: Partial<AdminProductImageUpdateRequest>) {
    if (busy || uploading) return;
    setForm(prev => ({ ...prev, images: prev.images.map((img, i) => i === index ? { ...img, ...value } : img) }));
  }

  async function uploadImages(files: FileList | null) {
    if (!files?.length || uploading || busy) return;
    setUploading(true);
    setError('');
    const uploaded: AdminProductImageUpdateRequest[] = [];
    try {
      for (const file of Array.from(files)) {
        if (!['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(file.type)) throw new Error('Chỉ hỗ trợ JPG, PNG, WebP hoặc GIF.');
        const result = await adminProductService.uploadImage(file);
        if (!result?.url || !result?.publicId) throw new Error('API upload không trả về URL hoặc publicId hợp lệ.');
        uploaded.push({ url: result.url, publicId: result.publicId, type: 'DETAIL', sortOrder: 0, variantIndex: null });
      }
    } catch (e) {
      setError(message(e));
    } finally {
      if (uploaded.length) setForm(prev => {
        const images = [...prev.images, ...uploaded].map((img, i) => ({ ...img, sortOrder: i }));
        if (!images.some(img => img.type === 'MAIN')) images[0] = { ...images[0], type: 'MAIN' };
        return { ...prev, images };
      });
      setUploading(false);
    }
  }

  function removeImage(index: number) {
    if (busy || uploading) return;
    setForm(prev => {
      const images = prev.images.filter((_, i) => i !== index);
      if (images.length && !images.some(img => img.type === 'MAIN')) images[0] = { ...images[0], type: 'MAIN' };
      return { ...prev, images: images.map((img, i) => ({ ...img, sortOrder: i })) };
    });
  }

  function validate(): string | null {
    if (!form.name.trim() || form.name.trim().length > 150) return 'Tên sản phẩm phải có từ 1 đến 150 ký tự.';
    if (!form.slug.trim() || form.slug.trim().length > 180) return 'Slug phải có từ 1 đến 180 ký tự.';
    if (!form.brandId) return 'Vui lòng chọn thương hiệu.';
    if (!brands.some(b => b.id === form.brandId && b.status === 'ACTIVE')) return 'Thương hiệu không tồn tại hoặc không còn hoạt động.';
    if (!form.categoryIds.length) return 'Vui lòng chọn ít nhất một danh mục.';
    if (form.categoryIds.some(id => !categories.some(c => c.id === id && c.status === 'ACTIVE'))) return 'Có danh mục không tồn tại hoặc không còn hoạt động.';
    if (form.collectionId != null && !collections.some(c => c.id === form.collectionId && c.brandId === form.brandId && c.status === 'ACTIVE')) return 'Bộ sưu tập không hợp lệ hoặc không còn hoạt động.';
    if (!form.variantAttributeIds.length) return 'Vui lòng chọn thuộc tính phiên bản.';
    if (form.variantAttributeIds.some(id => !(selectedValues[id] ?? []).length)) return 'Vui lòng chọn giá trị cho từng thuộc tính.';
    if (variantsDirty) return 'Thuộc tính đã thay đổi. Vui lòng tạo lại các phiên bản.';
    if (!form.variants.length) return 'Vui lòng thêm ít nhất một phiên bản.';
    if (props.mode === 'edit') {
      const oldIds = new Set(props.initialData.variants.map(v => v.id));
      const currentIds = new Set<number>();
      for (const variant of form.variants) {
        if (variant.id == null) continue;
        if (!oldIds.has(variant.id)) return 'Phiên bản không thuộc sản phẩm.';
        if (currentIds.has(variant.id)) return 'ID phiên bản bị trùng.';
        currentIds.add(variant.id);
      }
      if ([...oldIds].some(id => !currentIds.has(id))) return 'Không được xóa phiên bản đã tồn tại. Hãy chuyển sang INACTIVE.';
      if (form.variantAttributeIds.length !== props.initialData.variantAttributes.length || form.variantAttributeIds.some(id => !props.initialData.variantAttributes.some(a => a.id === id))) return 'Không được thay đổi bộ thuộc tính của sản phẩm đã tồn tại.';
      for (const variant of form.variants) {
        if (variant.id == null) continue;
        const old = props.initialData.variants.find(v => v.id === variant.id);
        if (old && combinationKey(variant.attributes) !== combinationKey(old.attributes)) return `Không được thay đổi tổ hợp thuộc tính của phiên bản ID ${variant.id}.`;
      }
    }
    const skus = new Set<string>();
    const keys = new Set<string>();
    for (const [i, v] of form.variants.entries()) {
      const prefix = `Phiên bản ${i + 1}`;
      if (!v.sku.trim()) return `${prefix}: thiếu SKU.`;
      const sku = v.sku.trim().toUpperCase();
      if (skus.has(sku)) return `${prefix}: SKU trùng.`;
      skus.add(sku);
      if (!Number.isFinite(v.originalPrice) || v.originalPrice < 0) return `${prefix}: giá gốc không hợp lệ.`;
      if (v.salePrice != null && (!Number.isFinite(v.salePrice) || v.salePrice < 0 || v.salePrice > v.originalPrice)) return `${prefix}: giá khuyến mãi không hợp lệ.`;
      if (v.attributes.length !== form.variantAttributeIds.length || new Set(v.attributes.map(a => a.attributeId)).size !== form.variantAttributeIds.length || v.attributes.some(a => !form.variantAttributeIds.includes(a.attributeId) || !a.attributeValueId)) return `${prefix}: chưa chọn đủ thuộc tính.`;
      if (v.combinationKey !== combinationKey(v.attributes)) return `${prefix}: combinationKey không khớp.`;
      if (!v.combinationKey || keys.has(v.combinationKey)) return `${prefix}: tổ hợp thuộc tính trùng hoặc thiếu.`;
      keys.add(v.combinationKey);
      if (v.attributes.some(a => !(selectedValues[a.attributeId] ?? []).includes(a.attributeValueId))) return `${prefix}: giá trị thuộc tính không hợp lệ.`;
    }
    if (form.images.length > 0 && form.images.filter(img => img.type === 'MAIN').length !== 1) return 'Sản phẩm phải có đúng một ảnh chính.';
    const imageIds = new Set<number>();
    for (const img of form.images) {
      if (!img.url.trim()) return 'URL hình ảnh không hợp lệ.';
      if (img.id != null) {
        if (imageIds.has(img.id)) return 'ID hình ảnh bị trùng.';
        imageIds.add(img.id);
        if (props.mode === 'edit' && ![...props.initialData.images, ...props.initialData.variants.flatMap(v => v.images)].some(old => old.id === img.id)) return 'Ảnh không thuộc sản phẩm.';
      }
      if (img.variantIndex != null && (!Number.isInteger(img.variantIndex) || img.variantIndex < 0 || img.variantIndex >= form.variants.length)) return 'Ảnh liên kết với phiên bản không hợp lệ.';
    }
    if (form.warranty && (!Number.isInteger(form.warranty.duration) || form.warranty.duration < 1)) return 'Thời hạn bảo hành phải là số nguyên dương.';
    if (props.mode === 'edit' && props.initialData.warranty && !form.warranty) return 'Backend chưa hỗ trợ xóa chính sách bảo hành đã tồn tại.';
    return null;
  }

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy || uploading || loading || addingAttribute || addingValue !== null) return;
    setError('');
    const err = validate();
    if (err) {
      setError(err);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setBusy(true);
    try {
      const payload: ProductFormValues = {
        ...form,
        name: form.name.trim(),
        slug: form.slug.trim(),
        variants: form.variants.map(v => ({ ...v, sku: v.sku.trim().toUpperCase(), combinationKey: combinationKey(v.attributes) })),
        images: form.images.map((img, i) => ({ ...img, sortOrder: i })),
        specifications: form.specifications?.filter(s => s.name?.trim() && (s.valueText?.trim() || s.valueNumber != null)).map(s => ({ ...s, name: s.name.trim() })),
      };
      if (props.mode === 'edit') {
        const updatePayload: AdminProductUpdateRequest = payload;
        await adminProductService.updateProduct(props.productId, updatePayload);
      } else {
        const createPayload: AdminProductCreateRequest = {
          ...payload,
          variants: payload.variants.map(v => ({ sku: v.sku, combinationKey: v.combinationKey, originalPrice: v.originalPrice, salePrice: v.salePrice, status: v.status, attributes: v.attributes })),
          images: payload.images.map(img => ({ url: img.url, publicId: img.publicId, type: img.type, sortOrder: img.sortOrder, variantIndex: img.variantIndex })),
        };
        await adminProductService.createProduct(createPayload);
      }
      router.push(`/admin/products?saved=${isEdit ? 'updated' : 'created'}`);
      router.refresh();
    } catch (e) {
      setError(message(e));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="mx-auto max-w-7xl space-y-6 pb-24">
      <div>
        <p className="text-[11px] uppercase tracking-wider text-stone-500">Admin / Sản phẩm / {isEdit ? 'Chỉnh sửa' : 'Thêm mới'}</p>
        <AdminPageTitle section="Sản phẩm" className="mt-3">{isEdit ? 'Chỉnh sửa sản phẩm' : 'Thêm sản phẩm mới'}</AdminPageTitle>
        <p data-admin-description>{isEdit ? 'Cập nhật thông tin, giá bán và hình ảnh sản phẩm.' : 'Nhập thông tin, phiên bản và hình ảnh sản phẩm.'}</p>
        {props.mode === 'edit' && <p className="mt-2 text-xs text-[#9a7b3c]">ID sản phẩm: {props.productId}</p>}
      </div>
      {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</p>}
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="space-y-6">
          <BasicInfoSection form={form} brands={brands} categories={categories} collections={collections} movements={movements} loading={loading} patch={patch} onNameChange={name => patch({ name, ...(!slugTouched ? { slug: slugify(name) } : {}) })} onSlugChange={slug => { setSlugTouched(true); patch({ slug }); }} onToggleCategory={toggleCategory} />
          <AttributesVariantsSection isEdit={isEdit} isExistingVariantValue={isExistingVariantValue} attributes={attributes} selectedAttributeIds={form.variantAttributeIds} selectedValues={selectedValues} newAttributeName={newAttributeName} newValues={newValues} addingAttribute={addingAttribute} addingValue={addingValue} variants={form.variants} variantsDirty={variantsDirty} loading={loading} busy={busy} setNewAttributeName={setNewAttributeName} setNewValue={(id, value) => setNewValues(prev => ({ ...prev, [id]: value }))} onAddAttribute={() => void addAttribute()} onAddValue={id => void addValue(id)} onToggleAttribute={toggleAttribute} onToggleValue={toggleValue} onGenerate={generateVariants} onUpdateVariant={updateVariant} onRemoveVariant={removeVariant} />
          <ProductImagesSection images={form.images} variants={form.variants} attributes={attributes} uploading={uploading} busy={busy} onUpload={uploadImages} onUpdate={updateImage} onRemove={removeImage} onSetMain={index => setForm(prev => ({ ...prev, images: prev.images.map((img, i) => ({ ...img, type: i === index ? 'MAIN' : 'DETAIL' })) }))} />
          <section className="rounded-xl border border-stone-200 bg-white p-5 md:p-6">
            <h2 className="mb-5 font-display text-xl text-[#0f1f3d]">5. Thông số kỹ thuật</h2>
            <SpecificationEditor value={form.specifications ?? []} onChange={specifications => patch({ specifications })} />
          </section>
        </div>
        <ProductSidebar form={form} patch={patch} isEdit={isEdit} hasExistingWarranty={props.mode === 'edit' && !!props.initialData.warranty} />
      </div>
      <div className="sticky bottom-4 z-20 flex items-center justify-between gap-3 rounded-xl border border-stone-200 bg-white/95 px-5 py-3 shadow-lg backdrop-blur">
        <span className="text-xs text-stone-500">{uploading ? 'Đang upload ảnh...' : isEdit ? 'Cập nhật sản phẩm' : 'Tạo sản phẩm mới'}</span>
        <div className="flex gap-2">
          <Link href="/admin/products" className="rounded-lg border border-stone-300 px-4 py-2.5 text-xs">Hủy</Link>
          <button type="submit" disabled={busy || uploading || loading || addingAttribute || addingValue !== null} className="rounded-lg bg-[#0f1f3d] px-5 py-2.5 text-xs font-semibold text-white disabled:opacity-50">{busy ? 'Đang lưu...' : isEdit ? 'Lưu thay đổi' : 'Tạo sản phẩm'}</button>
        </div>
      </div>
    </form>
  );
}
