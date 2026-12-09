import type { CategoryInput, Errors } from './admin-categories';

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

export const catCreate = (i: CategoryInput) => call<{ id: string }>('/api/admin/categories', 'POST', i);
export const catUpdate = (id: string, i: CategoryInput) => call<{ id: string }>(`/api/admin/categories/${id}`, 'PUT', i);
export const catStatus = (id: string, status: 'ACTIVE' | 'INACTIVE') => call(`/api/admin/categories/${id}`, 'PATCH', { status });
export const catMove = (id: string, move: 'up' | 'down') => call(`/api/admin/categories/${id}`, 'PATCH', { move });
export const catDelete = (id: string, detach: boolean) => call(`/api/admin/categories/${id}${detach ? '?detach=1' : ''}`, 'DELETE');