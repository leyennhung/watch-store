// Lớp lưu trữ sản phẩm — HIỆN ghi thẳng vào data/products.json (chỉ phù hợp chạy local / demo).
// Khi chuyển sang MySQL: giữ nguyên các hàm export bên dưới, chỉ thay phần bên trong.
import { promises as fs } from 'fs';
import path from 'path';
import { randomUUID } from 'crypto';
import type { Category, Movement, Product, ProductImage } from '@/types/watch';
import { colorStockTotal, slugify, type Meta, type ProductInput } from './admin-products';

const FILE = path.join(process.cwd(), 'data', 'products.json');
const CAT_FILE = path.join(process.cwd(), 'data', 'categories.json');

// Hàng đợi để các lần ghi không đè lên nhau.
let chain: Promise<unknown> = Promise.resolve();
function locked<T>(fn: () => Promise<T>): Promise<T> {
    const run = chain.then(fn, fn);
    chain = run.catch(() => undefined);
    return run;
}

export const writable = () => process.env.NODE_ENV !== 'production' || process.env.ALLOW_JSON_WRITES === '1';

export async function listProducts(): Promise<Product[]> {
    return JSON.parse(await fs.readFile(FILE, 'utf8')) as Product[];
}
const save = (list: Product[]) => fs.writeFile(FILE, JSON.stringify(list, null, 2) + '\n', 'utf8');

/** Dùng cho module khác (vd. category-repo) cần sửa hàng loạt sản phẩm một cách an toàn. */
export const mutateProducts = (fn: (list: Product[]) => void) => locked(async () => {
    const list = await listProducts();
    fn(list);
    await save(list);
});

export function getMeta(list: Product[], selfId?: string): Meta {
    const uniq = <T extends { id: string }>(xs: (T | null | undefined)[]) => [...new Map(xs.filter(Boolean).map((x) => [x!.id, x!] as [string, T])).values()];
    return {
        brands: uniq(list.map((p) => p.brand)),
        collections: uniq(list.map((p) => p.collection)),
        categories: uniq(list.flatMap((p) => p.categories ?? [])),
        movements: uniq(list.map((p) => p.movement)),
        taken: list.filter((p) => p.id !== selfId).map((p) => ({ id: p.id, sku: p.sku, slug: p.slug })),
    };
}

/** Danh mục "chuẩn" từ data/categories.json (nếu chưa có thì suy ra từ sản phẩm). */
async function categoryMaster(list: Product[]): Promise<Category[]> {
    try {
        return JSON.parse(await fs.readFile(CAT_FILE, 'utf8')) as Category[];
    } catch {
        return getMeta(list).categories;
    }
}
/** Như getMeta nhưng danh mục lấy từ trang quản lý danh mục (kể cả danh mục chưa có sản phẩm). */
export async function getMetaFull(list: Product[], selfId?: string): Promise<Meta> {
    return { ...getMeta(list, selfId), categories: await categoryMaster(list) };
}

const now = () => new Date().toISOString().slice(0, 19);
const money = (n: number) => n.toFixed(2);
const embedCategory = (c: Category): Category => ({ id: c.id, name: c.name, slug: c.slug, parent_id: c.parent_id ?? null, status: c.status });

function build(i: ProductInput, list: Product[], cats: Category[], base?: Product): Product {
    const meta = getMeta(list);
    const id = base?.id ?? randomUUID();
    const brand = meta.brands.find((b) => b.id === i.brand_id);
    const collection = meta.collections.find((c) => c.id === i.collection_id) ?? null;
    const categories = cats.filter((c) => i.category_ids.includes(c.id)).map(embedCategory);

    let movement: Movement | null = null;
    if (i.movement_id === '__new__') {
        const mid = `mv-${slugify(i.newMovement.name)}`;
        movement = meta.movements.find((m) => m.id === mid) ?? {
            id: mid, name: i.newMovement.name.trim(), type: i.newMovement.type, manufacturer: brand?.name,
            power_reserve: i.newMovement.power_reserve || null, jewel_count: i.newMovement.jewel_count || null, frequency: i.newMovement.frequency || null,
        };
    } else {
        movement = meta.movements.find((m) => m.id === i.movement_id) ?? null;
    }

    let nextImg = Math.max(0, ...list.flatMap((p) => (p.images ?? []).map((im) => im.id))) + 1;
    const prevByUrl = new Map((base?.images ?? []).map((im) => [im.url, im.id]));
    const images: ProductImage[] = i.images.map((im, idx) => ({
        id: prevByUrl.get(im.url) ?? nextImg++, product_id: id, url: im.url.trim(), type: im.type, sort_order: idx,
    }));

    const colors = i.colors.map((c) => ({ ...c, name: c.name.trim(), hex: c.hex.toLowerCase(), stock_quantity: Number(c.stock_quantity) || 0 }));
    const s = i.spec;

    return {
        id, sku: i.sku.trim(), name: i.name.trim(), slug: i.slug.trim(),
        brand_id: i.brand_id, collection_id: collection?.id ?? null, movement_id: movement?.id ?? null,
        gender: i.gender, description: i.description.trim(),
        original_price: money(i.original_price), sale_price: i.sale_price == null ? null : money(i.sale_price),
        // Có màu sắc => tồn kho sản phẩm = tổng tồn kho các màu.
        stock_quantity: colors.length ? colorStockTotal(colors) : i.stock_quantity,
        reserved_quantity: i.reserved_quantity, status: i.status,
        created_at: base?.created_at ?? now(), updated_at: now(),
        brand, collection, movement, categories,
        specification: {
            product_id: id, case_material: s.case_material, case_diameter_mm: money(s.case_diameter_mm), case_thickness_mm: money(s.case_thickness_mm),
            dial_color: s.dial_color, strap_material: s.strap_material, strap_color: s.strap_color, crystal: s.crystal,
            water_resistance: money(s.water_resistance), water_resistance_unit: s.water_resistance_unit, clasp_type: s.clasp_type || undefined,
        },
        images, colors,
        warranty: { product_id: id, duration: i.warranty.duration, unit: i.warranty.unit },
    };
}

export const createProduct = (i: ProductInput) => locked(async () => {
    const list = await listProducts();
    const p = build(i, list, await categoryMaster(list));
    await save([...list, p]);
    return p;
});

export const updateProduct = (id: string, i: ProductInput) => locked(async () => {
    const list = await listProducts();
    const idx = list.findIndex((p) => p.id === id);
    if (idx < 0) return null;
    const p = build(i, list, await categoryMaster(list), list[idx]);
    list[idx] = p;
    await save(list);
    return p;
});

export const deleteProduct = (id: string) => locked(async () => {
    const list = await listProducts();
    const next = list.filter((p) => p.id !== id);
    if (next.length === list.length) return false;
    await save(next);
    return true;
});

export const bulkUpdate = (ids: string[], action: 'hide' | 'price', percent = 0) => locked(async () => {
    const list = await listProducts();
    let n = 0;
    for (const p of list) {
        if (!ids.includes(p.id)) continue;
        n++;
        p.updated_at = now();
        if (action === 'hide') p.status = 'INACTIVE';
        else {
            const f = 1 + percent / 100;
            const r = (v: number | string) => money(Math.round((Number(v) * f) / 1000) * 1000);
            p.original_price = r(p.original_price);
            if (p.sale_price != null) p.sale_price = r(p.sale_price);
        }
    }
    await save(list);
    return n;
});