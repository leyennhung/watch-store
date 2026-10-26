// Kiểu dữ liệu + kiểm tra hợp lệ DÙNG CHUNG cho giao diện (client) và API (server).
import type { Category } from '@/types/watch';

export type MenuPosition = 'MENU_MAIN' | 'HOME' | 'FOOTER';
export const MENU_LABELS: Record<MenuPosition, string> = { MENU_MAIN: 'Menu chính', HOME: 'Trang chủ', FOOTER: 'Footer' };
export const MENU_POSITIONS = Object.keys(MENU_LABELS) as MenuPosition[];

export type AdminCategory = Category & {
    image?: string;
    sort_order: number;
    menu_positions: MenuPosition[];
    created_at: string;
    updated_at: string;
};

export type CategoryInput = {
    name: string; slug: string;
    parent_id: string; // '' = danh mục chính
    description: string; image: string;
    menu_positions: MenuPosition[]; status: 'ACTIVE' | 'INACTIVE';
};

export type Counts = Record<string, { own: number; total: number }>; // own: SP trực tiếp; total: gồm cả danh mục con
export type Errors = Record<string, string>;

export const emptyCategory = (parent_id = ''): CategoryInput => ({
    name: '', slug: '', parent_id, description: '', image: '', menu_positions: ['MENU_MAIN'], status: 'ACTIVE',
});
export const categoryToInput = (c: AdminCategory): CategoryInput => ({
    name: c.name, slug: c.slug, parent_id: c.parent_id ?? '', description: c.description ?? '', image: c.image ?? '',
    menu_positions: [...c.menu_positions], status: c.status,
});

const byOrder = (a: AdminCategory, b: AdminCategory) => a.sort_order - b.sort_order || a.name.localeCompare(b.name, 'vi');

/** Cây 2 cấp: danh mục chính + danh mục con, đã sắp theo sort_order. */
export function orderedTree(all: AdminCategory[]) {
    const ids = new Set(all.map((c) => c.id));
    const roots = all.filter((c) => !c.parent_id || !ids.has(c.parent_id)).sort(byOrder);
    return roots.map((root) => ({ root, kids: all.filter((c) => c.parent_id === root.id).sort(byOrder) }));
}

export function validateCategory(i: CategoryInput, all: AdminCategory[], selfId?: string): Errors {
    const e: Errors = {};
    if (i.name.trim().length < 2) e.name = 'Nhập tên danh mục.';
    if (!i.slug.trim()) e.slug = 'Nhập đường dẫn (slug).';
    else if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(i.slug)) e.slug = 'Slug chỉ gồm chữ thường, số và dấu gạch ngang.';
    else if (all.some((c) => c.slug === i.slug && c.id !== selfId)) e.slug = 'Đường dẫn đã tồn tại.';
    if (i.parent_id) {
        const p = all.find((c) => c.id === i.parent_id);
        if (!p) e.parent_id = 'Danh mục cha không tồn tại.';
        else if (p.id === selfId) e.parent_id = 'Không thể chọn chính danh mục này làm cha.';
        else if (p.parent_id) e.parent_id = 'Chỉ hỗ trợ tối đa 2 cấp danh mục.';
        else if (selfId && all.some((c) => c.parent_id === selfId)) e.parent_id = 'Danh mục đang có danh mục con nên không thể trở thành danh mục con.';
    }
    if (i.image.trim() && !/^(https?:\/\/|\/)\S+$/.test(i.image.trim())) e.image = 'Đường dẫn ảnh phải bắt đầu bằng http(s):// hoặc /';
    if (i.menu_positions.some((m) => !MENU_POSITIONS.includes(m))) e.menu_positions = 'Vị trí menu không hợp lệ.';
    return e;
}