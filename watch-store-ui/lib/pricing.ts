import { COUPONS, MEMBER_RATE } from './money';
import { SERVICES, getItem } from './catalog';

// Dùng chung cho Giỏ hàng, Checkout VÀ API server => cùng một công thức tính tiền.
export const cartSubtotal = (cart: { id: string; qty: number }[]) =>
    cart.reduce((n, l) => n + (getItem(l.id)?.price ?? 0) * l.qty, 0);

export function computeTotals(o: { subtotal: number; serviceIds: string[]; couponCode?: string; shippingFee?: number }) {
    const couponRate = COUPONS[(o.couponCode ?? '').trim().toUpperCase()] ?? 0;
    const member = Math.round(o.subtotal * MEMBER_RATE);
    const coupon = Math.round(o.subtotal * couponRate);
    const services = SERVICES.filter((s) => o.serviceIds.includes(s.id)).reduce((n, s) => n + s.price, 0);
    const shipping = o.shippingFee ?? 0;
    return { subtotal: o.subtotal, member, coupon, couponRate, services, shipping, total: o.subtotal - member - coupon + services + shipping };
}
export type Totals = ReturnType<typeof computeTotals>;