'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMemo, useState, type FormEvent, type ReactNode } from 'react';
import { Field, IconInput, inputCls } from '../auth/Field';
import { useStore } from '../../features/home/components/StoreProvider';
import CheckoutSteps from './CheckoutSteps';
import ShippingMethods from './ShippingMethods';
import PaymentMethods from './PaymentMethods';
import OrderPanel from './OrderPanel';
import { getItem } from '@/lib/catalog';
import { availableQty, formatVND } from '@/lib/format';
import { computeTotals } from '@/lib/pricing';
import { COD_MAX, SALONS, SHIPPING, validateCheckout, type CheckoutValues } from '@/lib/checkout';
import { createOrder } from '@/lib/order-client';

const Section = ({ n, title, aside, children }: { n: string; title: string; aside?: ReactNode; children: ReactNode }) => (
    <section className="rounded-xl border border-stone-200 bg-white p-5 md:p-6">
        <div className="mb-5 flex items-center justify-between gap-3">
            <h2 className="flex items-center gap-3 font-display text-2xl text-[#0f1f3d]">
                <span className="flex h-7 w-7 items-center justify-center rounded bg-[#0f1f3d] font-sans text-[11px] font-semibold text-white">{n}</span>{title}
            </h2>
            {aside}
        </div>
        {children}
    </section>
);

const empty: CheckoutValues = {
    fullName: '', phone: '', email: '', province: '', district: '', ward: '', address: '', note: '',
    delivery: 'standard', salon: SALONS[0], payment: 'cod', agree: false,
};

export default function CheckoutView() {
    const router = useRouter();
    const { cart, services, engraving, coupon, ready, clearCart } = useStore();
    const [v, setV] = useState<CheckoutValues>(empty);
    const [paymentTouched, setPaymentTouched] = useState(false);
    const [errors, setErrors] = useState<ReturnType<typeof validateCheckout>>({});
    const [notice, setNotice] = useState('');
    const [busy, setBusy] = useState(false);
    const [placed, setPlaced] = useState(false);

    const set = <K extends keyof CheckoutValues>(k: K, val: CheckoutValues[K]) => setV((x) => ({ ...x, [k]: val }));

    // ===== Dữ liệu lấy từ giỏ hàng (store dùng chung) =====
    const lines = useMemo(() => cart.flatMap((l) => { const item = getItem(l.id); return item ? [{ ...l, item }] : []; }), [cart]);
    const subtotal = lines.reduce((n, l) => n + l.item.price * l.qty, 0);
    const ship = SHIPPING.find((s) => s.id === v.delivery)!;
    const totals = computeTotals({ subtotal, serviceIds: services, couponCode: coupon, shippingFee: ship.fee });
    const blocked = lines.some((l) => l.item.kind === 'watch' && (l.item.p.status === 'OUT_OF_STOCK' || availableQty(l.item.p) < l.qty));
    const codOk = totals.total <= COD_MAX;
    const payment = !paymentTouched && !codOk ? 'bank' : v.payment === 'cod' && !codOk ? 'bank' : v.payment;

    async function onSubmit(e: FormEvent) {
        e.preventDefault();
        setNotice('');
        const values = { ...v, payment };
        const next = validateCheckout(values, totals.total);
        setErrors(next);
        if (Object.keys(next).length) {
            setNotice('Vui lòng kiểm tra lại các trường được đánh dấu.');
            document.querySelector('[aria-invalid="true"]')?.scrollIntoView({ block: 'center', behavior: 'smooth' });
            return;
        }
        setBusy(true);
        const { agree: _a, ...customer } = values;
        const res = await createOrder({ customer, items: lines.map((l) => ({ id: l.id, qty: l.qty })), services, engraving, coupon });
        setBusy(false);
        if (!res.ok) { setNotice(res.message); return; }

        try {
            sessionStorage.setItem('horloge:lastOrder', JSON.stringify({ code: res.orderCode, total: res.total, payment, name: values.fullName, email: values.email }));
        } catch { /* bỏ qua */ }
        setPlaced(true);
        clearCart();
        if (res.paymentUrl) window.location.assign(res.paymentUrl);
        else router.push(`/checkout/success?code=${encodeURIComponent(res.orderCode)}`);
    }

    const err = (k: keyof CheckoutValues) => errors[k];

    if (!ready || placed)
        return <p className="mx-auto max-w-6xl px-6 py-32 text-center text-sm text-stone-400">{placed ? 'Đang hoàn tất đơn hàng…' : 'Đang tải thông tin đơn hàng…'}</p>;

    if (lines.length === 0)
        return (
            <div className="mx-auto my-20 max-w-xl rounded-xl border border-dashed border-stone-300 bg-white p-12 text-center">
                <p className="font-display text-2xl text-[#0f1f3d]">Chưa có sản phẩm để thanh toán</p>
                <p className="mt-2 text-sm text-stone-500">Hãy thêm sản phẩm vào giỏ hàng trước khi đặt hàng.</p>
                <Link href="/search" className="mt-6 inline-block rounded bg-[#0f1f3d] px-5 py-3 text-xs font-medium text-white">Khám phá bộ sưu tập</Link>
            </div>
        );

    return (
        <form onSubmit={onSubmit} noValidate>
            <div className="mx-auto max-w-6xl px-6 pt-8">
                <div className="flex flex-wrap items-end justify-between gap-4">
                    <div>
                        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#9a7b3c]">● Thủ tục thượng khách + Haute Horlogerie Concierge</p>
                        <h1 className="mt-2 font-display text-4xl text-[#0f1f3d] md:text-5xl">Thanh Toán &amp; Đặt Hàng</h1>
                    </div>
                    <CheckoutSteps current={2} />
                </div>
            </div>

            <div className="mx-auto grid max-w-6xl gap-6 px-6 py-8 lg:grid-cols-[1fr_380px]">
                <div className="space-y-6">
                    <Section n="01" title="Thông Tin Nhận Hàng">
                        <div className="grid gap-4 sm:grid-cols-2">
                            <Field label="Họ và tên" required htmlFor="fullName" error={err('fullName')}>
                                <IconInput id="fullName" value={v.fullName} onChange={(e) => set('fullName', e.target.value)} autoComplete="name" placeholder="Nguyễn Văn Hoàng" invalid={!!err('fullName')} />
                            </Field>
                            <Field label="Số điện thoại" required htmlFor="phone" error={err('phone')}>
                                <IconInput id="phone" type="tel" value={v.phone} onChange={(e) => set('phone', e.target.value)} autoComplete="tel" placeholder="0988 123 456" invalid={!!err('phone')} />
                            </Field>
                        </div>
                        <div className="mt-4">
                            <Field label="Email nhận thông báo đơn hàng" required htmlFor="email" error={err('email')}>
                                <IconInput id="email" type="email" value={v.email} onChange={(e) => set('email', e.target.value)} autoComplete="email" placeholder="hoang.nguyen@genève-patrimony.vn" invalid={!!err('email')} />
                            </Field>
                            <p className="mt-1 text-[10px] text-stone-400">Thông tin của bạn chỉ dùng để xử lý đơn hàng và liên hệ giao nhận.</p>
                        </div>

                        {v.delivery === 'pickup' ? (
                            <div className="mt-4">
                                <Field label="Salon nhận hàng" htmlFor="salon">
                                    <select id="salon" value={v.salon} onChange={(e) => set('salon', e.target.value)} className={inputCls}>
                                        {SALONS.map((s) => <option key={s}>{s}</option>)}
                                    </select>
                                </Field>
                            </div>
                        ) : (
                            <>
                                <div className="mt-4 grid gap-4 sm:grid-cols-3">
                                    <Field label="Tỉnh / Thành phố" required htmlFor="province" error={err('province')}>
                                        <IconInput id="province" value={v.province} onChange={(e) => set('province', e.target.value)} autoComplete="address-level1" placeholder="TP. Hà Nội" invalid={!!err('province')} />
                                    </Field>
                                    <Field label="Quận / Huyện" required htmlFor="district" error={err('district')}>
                                        <IconInput id="district" value={v.district} onChange={(e) => set('district', e.target.value)} autoComplete="address-level2" placeholder="Quận Hoàn Kiếm" invalid={!!err('district')} />
                                    </Field>
                                    <Field label="Phường / Xã" required htmlFor="ward" error={err('ward')}>
                                        <IconInput id="ward" value={v.ward} onChange={(e) => set('ward', e.target.value)} placeholder="Phường Tràng Tiền" invalid={!!err('ward')} />
                                    </Field>
                                </div>
                                <div className="mt-4">
                                    <Field label="Địa chỉ chi tiết" required htmlFor="address" error={err('address')}>
                                        <IconInput id="address" value={v.address} onChange={(e) => set('address', e.target.value)} autoComplete="street-address" placeholder="Biệt thự 08, Phố Tràng Tiền" invalid={!!err('address')} />
                                    </Field>
                                </div>
                            </>
                        )}

                        <div className="mt-4">
                            <Field label="Ghi chú đơn hàng" htmlFor="note">
                                <textarea id="note" rows={3} value={v.note} onChange={(e) => set('note', e.target.value)} className={inputCls}
                                    placeholder="Ví dụ: Hẹn giao ngoài giờ hành chính, gọi trước khi giao…" />
                            </Field>
                        </div>
                    </Section>

                    <Section n="02" title="Phương Thức Giao Hàng">
                        <ShippingMethods value={v.delivery} onChange={(d) => set('delivery', d)} />
                        {v.delivery === 'express' && <p className="mt-3 text-[11px] text-stone-500">Hỏa tốc chỉ áp dụng tại Hà Nội và TP.HCM.</p>}
                    </Section>

                    <Section n="03" title="Phương Thức Thanh Toán" aside={<span className="text-[10px] font-semibold uppercase tracking-wider text-stone-400">An toàn &amp; bảo mật</span>}>
                        <PaymentMethods value={payment} codOk={codOk} fullName={v.fullName} error={err('payment')}
                            onChange={(p) => { setPaymentTouched(true); set('payment', p); }} />
                    </Section>
                </div>

                <OrderPanel lines={lines} totals={totals} busy={busy} blocked={blocked} notice={notice}
                    shippingLabel={ship.fee === 0 ? 'MIỄN PHÍ' : formatVND(ship.fee)}
                    agree={v.agree} agreeError={err('agree')} onAgree={(a) => set('agree', a)} />
            </div>
        </form>
    );
}