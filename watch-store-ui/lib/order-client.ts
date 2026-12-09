import type { CheckoutValues } from './checkout';

export type OrderPayload = {
    customer: Omit<CheckoutValues, 'agree'>;
    items: { id: string; qty: number }[];
    services: string[];
    engraving: string;
    coupon: string;
};
export type OrderResult =
    | { ok: true; orderCode: string; total: number; paymentUrl?: string }
    | { ok: false; message: string };

export async function createOrder(payload: OrderPayload): Promise<OrderResult> {
    try {
        const res = await fetch('/api/orders', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) return { ok: false, message: data.message ?? 'Không thể tạo đơn hàng. Vui lòng thử lại.' };
        return { ok: true, orderCode: data.orderCode, total: data.total, paymentUrl: data.paymentUrl };
    } catch {
        return { ok: false, message: 'Không thể kết nối máy chủ. Vui lòng thử lại sau.' };
    }
}