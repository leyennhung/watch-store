import type { Errors, ProductInput } from './admin-products';

type Res<T = unknown> = { ok: true; data: T } | { ok: false; message: string; errors?: Errors };

async function call<T>(url: string, method: string, body?: unknown): Promise<Res<T>> {
    try {
        const r = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
        const data = await r.json().catch(() => ({}));
        return r.ok ? { ok: true, data } : { ok: false, message: data.message ?? 'Thao tác không thành công.', errors: data.errors };
    } catch {
        return { ok: false, message: 'Không thể kết nối máy chủ.' };
    }
}

export const apiCreate = (i: ProductInput) => call<{ id: string }>('/api/admin/products', 'POST', i);
export const apiUpdate = (id: string, i: ProductInput) => call<{ id: string }>(`/api/admin/products/${id}`, 'PUT', i);
export const apiDelete = (id: string) => call(`/api/admin/products/${id}`, 'DELETE');
export const apiBulk = (ids: string[], action: 'hide' | 'price', percent?: number) => call<{ updated: number }>('/api/admin/products', 'PATCH', { ids, action, percent });