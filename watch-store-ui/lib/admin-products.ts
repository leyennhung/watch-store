// Kiểu dữ liệu + kiểm tra hợp lệ DÙNG CHUNG cho form (client) và API (server).
import type { Brand, Category, Collection, Movement, Product, ProductColor } from '@/types/watch';

export type ImageInput = { url: string; type: 'MAIN' | 'DETAIL' | 'THUMBNAIL' };

export type ProductInput = {
    sku: string; name: string; slug: string; gender: Product['gender']; description: string;
    brand_id: string; collection_id: string; category_ids: string[];
    movement_id: string; // '' | id có sẵn | '__new__'
    newMovement: { name: string; type: Movement['type']; power_reserve: number; jewel_count: number; frequency: number };
    original_price: number; sale_price: number | null;
    stock_quantity: number; reserved_quantity: number; status: Product['status'];
    spec: {
        case_material: string; case_diameter_mm: number; case_thickness_mm: number; dial_color: string;
        strap_material: string; strap_color: string; crystal: string;
        water_resistance: number; water_resistance_unit: 'METER' | 'BAR' | 'ATM'; clasp_type: string;
    };
    warranty: { duration: number; unit: 'MONTH' | 'YEAR' };
    colors: ProductColor[];
    images: ImageInput[];
};

export type Meta = {
    brands: Brand[]; collections: Collection[]; categories: Category[]; movements: Movement[];
    taken: { id: string; sku: string; slug: string }[]; // để kiểm tra trùng SKU / slug
};

export const STATUS_OPTIONS: { id: Product['status']; label: string; cls: string }[] = [
    { id: 'ACTIVE', label: 'Đang bán', cls: 'bg-emerald-50 text-emerald-700' },
    { id: 'INACTIVE', label: 'Tạm ẩn', cls: 'bg-stone-200 text-stone-600' },
    { id: 'DRAFT', label: 'Bản nháp', cls: 'bg-sky-50 text-sky-700' },
    { id: 'OUT_OF_STOCK', label: 'Hết hàng', cls: 'bg-red-50 text-red-700' },
];

export const slugify = (s: string) =>
    s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D')
        .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

export const colorStockTotal = (colors: ProductColor[]) => colors.reduce((n, c) => n + (Number(c.stock_quantity) || 0), 0);

export const emptyInput = (brandId = ''): ProductInput => ({
    sku: '', name: '', slug: '', gender: 'UNISEX', description: '',
    brand_id: brandId, collection_id: '', category_ids: [], movement_id: '',
    newMovement: { name: '', type: 'AUTOMATIC', power_reserve: 70, jewel_count: 25, frequency: 28800 },
    original_price: 0, sale_price: null, stock_quantity: 0, reserved_quantity: 0, status: 'DRAFT',
    spec: { case_material: '', case_diameter_mm: 0, case_thickness_mm: 0, dial_color: '', strap_material: '', strap_color: '', crystal: 'Sapphire', water_resistance: 0, water_resistance_unit: 'METER', clasp_type: '' },
    warranty: { duration: 5, unit: 'YEAR' },
    colors: [], images: [],
});

export function productToInput(p: Product): ProductInput {
    const s = p.specification;
    const base = emptyInput(p.brand_id);
    return {
        ...base,
        sku: p.sku, name: p.name, slug: p.slug, gender: p.gender, description: p.description ?? '',
        collection_id: p.collection_id ?? '', category_ids: (p.categories ?? []).map((c) => c.id), movement_id: p.movement_id ?? '',
        original_price: Number(p.original_price), sale_price: p.sale_price == null ? null : Number(p.sale_price),
        stock_quantity: p.stock_quantity, reserved_quantity: p.reserved_quantity, status: p.status,
        spec: {
            case_material: s?.case_material ?? '', case_diameter_mm: Number(s?.case_diameter_mm ?? 0), case_thickness_mm: Number(s?.case_thickness_mm ?? 0),
            dial_color: s?.dial_color ?? '', strap_material: s?.strap_material ?? '', strap_color: s?.strap_color ?? '', crystal: s?.crystal ?? '',
            water_resistance: Number(s?.water_resistance ?? 0), water_resistance_unit: s?.water_resistance_unit ?? 'METER', clasp_type: s?.clasp_type ?? '',
        },
        warranty: { duration: p.warranty?.duration ?? 5, unit: p.warranty?.unit ?? 'YEAR' },
        colors: (p.colors ?? []).map((c) => ({ ...c })),
        images: [...(p.images ?? [])].sort((a, b) => a.sort_order - b.sort_order).map((i) => ({ url: i.url, type: i.type })),
    };
}

export type Errors = Record<string, string>;
const validUrl = (u: string) => /^(https?:\/\/|\/)\S+$/.test(u.trim());

export function validateProduct(i: ProductInput, taken: Meta['taken']): Errors {
    const e: Errors = {};
    if (i.name.trim().length < 2) e.name = 'Nhập tên sản phẩm.';
    if (!i.sku.trim()) e.sku = 'Nhập mã SKU.';
    else if (taken.some((t) => t.sku.toLowerCase() === i.sku.trim().toLowerCase())) e.sku = 'SKU đã tồn tại.';
    if (!i.slug.trim()) e.slug = 'Nhập đường dẫn (slug).';
    else if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(i.slug)) e.slug = 'Slug chỉ gồm chữ thường, số và dấu gạch ngang.';
    else if (taken.some((t) => t.slug === i.slug)) e.slug = 'Slug đã tồn tại.';
    if (!i.brand_id) e.brand_id = 'Chọn thương hiệu.';
    if (!(i.original_price > 0)) e.original_price = 'Giá niêm yết phải lớn hơn 0.';
    if (i.sale_price != null && !(i.sale_price > 0 && i.sale_price < i.original_price)) e.sale_price = 'Giá khuyến mãi phải lớn hơn 0 và nhỏ hơn giá niêm yết.';
    if (!Number.isInteger(i.stock_quantity) || i.stock_quantity < 0) e.stock_quantity = 'Tồn kho phải là số nguyên ≥ 0.';
    if (!Number.isInteger(i.reserved_quantity) || i.reserved_quantity < 0) e.reserved_quantity = 'Số giữ chỗ phải là số nguyên ≥ 0.';
    if (i.movement_id === '__new__' && !i.newMovement.name.trim()) e.movement_id = 'Nhập tên calibre mới.';
    if (!(i.warranty.duration > 0)) e.warranty = 'Thời hạn bảo hành phải lớn hơn 0.';

    const names = new Set<string>();
    for (const c of i.colors) {
        const n = c.name.trim().toLowerCase();
        if (!n) { e.colors = 'Mỗi màu cần có tên.'; break; }
        if (names.has(n)) { e.colors = `Màu "${c.name}" bị trùng tên.`; break; }
        names.add(n);
        if (!/^#[0-9a-fA-F]{6}$/.test(c.hex)) { e.colors = `Mã màu của "${c.name}" không hợp lệ.`; break; }
        if (!Number.isInteger(Number(c.stock_quantity)) || Number(c.stock_quantity) < 0) { e.colors = `Tồn kho của màu "${c.name}" phải là số nguyên ≥ 0.`; break; }
    }
    if (i.images.some((im) => !validUrl(im.url))) e.images = 'Có ảnh với đường dẫn không hợp lệ (cần bắt đầu bằng http(s):// hoặc /).';
    return e;
}