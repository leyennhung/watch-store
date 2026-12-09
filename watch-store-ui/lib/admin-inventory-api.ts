import type { Errors, ItemSettings, ReceiptInput } from './admin-inventory';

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

export const invCreateReceipt = (i: ReceiptInput) => call<{ id: string }>('/api/admin/inventory/receipts', 'POST', i);
export const invAdvance = (id: string) => call<{ id: string; status: string }>(`/api/admin/inventory/receipts/${id}`, 'PATCH', { action: 'advance' });
export const invCancel = (id: string) => call(`/api/admin/inventory/receipts/${id}`, 'PATCH', { action: 'cancel' });
export const invSettings = (productId: string, s: ItemSettings) => call(`/api/admin/inventory/items/${productId}`, 'PUT', s);