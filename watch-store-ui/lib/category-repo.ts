// Lớp lưu trữ danh mục — HIỆN ghi vào data/categories.json (chỉ phù hợp chạy local / demo).
// Khi chuyển sang MySQL: giữ nguyên các hàm export, chỉ thay phần bên trong.
import { promises as fs } from 'fs';
import path from 'path';
import type { Category } from '@/types/watch';
import { slugify } from './admin-products';
import type { AdminCategory, CategoryInput, MenuPosition } from './admin-categories';
import { listProducts, mutateProducts } from './product-repo';

const FILE = path.join(process.cwd(), 'data', 'categories.json');
const now = () => new Date().toISOString().slice(0, 19);

let chain: Promise<unknown> = Promise.resolve();
function locked<T>(fn: () => Promise<T>): Promise<T> {
    const run = chain.then(fn, fn);
    chain = run.catch(() => undefined);
    return run;
}

export async function listCategories(): Promise<AdminCategory[]> {
    try {
        return JSON.parse(await fs.readFile(FILE, 'utf8')) as AdminCategory[];
    } catch {
        // Chưa có categories.json: suy ra từ danh mục gắn trong products.json.
        const map = new Map<string, Category>();
        (await listProducts()).forEach((p) => p.categories?.forEach((c) => map.set(c.id, c)));
        return [...map.values()].map((c, i) => ({ ...c, parent_id: c.parent_id ?? null, menu_positions: ['MENU_MAIN'] as MenuPosition[], sort_order: i + 1, created_at: now(), updated_at: now() }));
    }
}
const save = (list: AdminCategory[]) => fs.writeFile(FILE, JSON.stringify(list, null, 2) + '\n', 'utf8');

const embed = (c: AdminCategory): Category => ({ id: c.id, name: c.name, slug: c.slug, parent_id: c.parent_id, status: c.status });

/** Đồng bộ bản sao danh mục nhúng trong products.json. */
const syncProducts = (c: AdminCategory) => mutateProducts((list) => {
    for (const p of list) if (p.categories?.some((x) => x.id === c.id)) p.categories = p.categories.map((x) => (x.id === c.id ? embed(c) : x));
});

const siblings = (list: AdminCategory[], parent: string | null) =>
    list.filter((c) => (c.parent_id ?? null) === parent).sort((a, b) => a.sort_order - b.sort_order || a.name.localeCompare(b.name, 'vi'));
function renumber(list: AdminCategory[], parent: string | null) { siblings(list, parent).forEach((c, i) => { c.sort_order = i + 1; }); }

export const createCategory = (i: CategoryInput) => locked(async () => {
    const list = await listCategories();
    let id = `cat-${i.slug}`;
    for (let n = 2; list.some((c) => c.id === id); n++) id = `cat-${i.slug}-${n}`;
    const parent = i.parent_id || null;
    const c: AdminCategory = {
        id, name: i.name.trim(), slug: i.slug.trim(), parent_id: parent, description: i.description.trim() || undefined,
        image: i.image.trim() || undefined, menu_positions: i.menu_positions, status: i.status,
        sort_order: Math.max(0, ...siblings(list, parent).map((s) => s.sort_order)) + 1, created_at: now(), updated_at: now(),
    };
    await save([...list, c]);
    return c;
});

export const updateCategory = (id: string, i: CategoryInput) => locked(async () => {
    const list = await listCategories();
    const c = list.find((x) => x.id === id);
    if (!c) return null;
    const oldParent = c.parent_id ?? null;
    const parent = i.parent_id || null;
    Object.assign(c, {
        name: i.name.trim(), slug: i.slug.trim(), parent_id: parent, description: i.description.trim() || undefined,
        image: i.image.trim() || undefined, menu_positions: i.menu_positions, status: i.status, updated_at: now(),
    });
    if (parent !== oldParent) {
        c.sort_order = Math.max(0, ...siblings(list.filter((x) => x.id !== id), parent).map((s) => s.sort_order)) + 1;
        renumber(list, oldParent);
    }
    await save(list);
    await syncProducts(c);
    return c;
});

export const setCategoryStatus = (id: string, status: 'ACTIVE' | 'INACTIVE') => locked(async () => {
    const list = await listCategories();
    const c = list.find((x) => x.id === id);
    if (!c) return null;
    c.status = status; c.updated_at = now();
    await save(list);
    await syncProducts(c);
    return c;
});

export const moveCategory = (id: string, dir: 'up' | 'down') => locked(async () => {
    const list = await listCategories();
    const c = list.find((x) => x.id === id);
    if (!c) return false;
    const sib = siblings(list, c.parent_id ?? null);
    const idx = sib.findIndex((x) => x.id === id);
    const j = dir === 'up' ? idx - 1 : idx + 1;
    if (j < 0 || j >= sib.length) return true;
    [sib[idx], sib[j]] = [sib[j], sib[idx]];
    sib.forEach((x, k) => { x.sort_order = k + 1; });
    await save(list);
    return true;
});

export type DeleteResult = { ok: true } | { ok: false; code: 'NOT_FOUND' | 'HAS_CHILDREN' | 'HAS_PRODUCTS'; count?: number };

export const deleteCategory = (id: string, detach: boolean) => locked(async (): Promise<DeleteResult> => {
    const list = await listCategories();
    const c = list.find((x) => x.id === id);
    if (!c) return { ok: false, code: 'NOT_FOUND' };
    const kids = list.filter((x) => x.parent_id === id).length;
    if (kids) return { ok: false, code: 'HAS_CHILDREN', count: kids };
    const attached = (await listProducts()).filter((p) => p.categories?.some((x) => x.id === id)).length;
    if (attached && !detach) return { ok: false, code: 'HAS_PRODUCTS', count: attached };
    const next = list.filter((x) => x.id !== id);
    renumber(next, c.parent_id ?? null);
    await save(next);
    if (attached) await mutateProducts((ps) => { for (const p of ps) if (p.categories) p.categories = p.categories.filter((x) => x.id !== id); });
    return { ok: true };
});

export { slugify };