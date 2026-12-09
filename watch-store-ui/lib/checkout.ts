import { norm } from './search';

export type DeliveryId = 'standard' | 'express' | 'pickup';
export type PaymentId = 'cod' | 'vnpay' | 'momo' | 'bank';

export const SHIPPING = [
    { id: 'standard', title: 'Giao hàng tiêu chuẩn', tag: 'Toàn quốc', desc: 'Toàn quốc, đóng gói an toàn. Dự kiến 2–4 ngày làm việc.', fee: 0, badge: 'MIỄN PHÍ' },
    { id: 'express', title: 'Giao hàng hỏa tốc', tag: 'Nội thành', desc: 'Giao nhanh trong 2–4 giờ tại Hà Nội & TP.HCM.', fee: 0, badge: 'MIỄN PHÍ VIP' },
    { id: 'pickup', title: 'Nhận tại Flagship Salon', tag: 'Tại salon', desc: 'Nhận hàng và được chuyên viên bàn giao trực tiếp tại salon.', fee: 0, badge: 'MIỄN PHÍ' },
] as const satisfies readonly { id: DeliveryId; title: string; tag: string; desc: string; fee: number; badge: string }[];

export const PAYMENTS = [
    { id: 'cod', title: 'Thanh toán khi nhận hàng (COD)', desc: 'Kiểm tra sản phẩm và thanh toán trực tiếp khi nhận hàng.' },
    { id: 'vnpay', title: 'Cổng thanh toán VNPAY (QR Pay, Thẻ ATM, Visa/Master)', desc: 'Hỗ trợ quét mã VNPAY-QR và thẻ nội địa, quốc tế.' },
    { id: 'momo', title: 'Ví điện tử MoMo', desc: 'Thanh toán nhanh chóng, an toàn bằng quy trình qua ứng dụng MoMo.' },
    { id: 'bank', title: 'Chuyển khoản ngân hàng trực tiếp', desc: 'Chuyển khoản theo thông tin bên dưới, đơn được xác nhận sau khi nhận tiền.' },
] as const satisfies readonly { id: PaymentId; title: string; desc: string }[];

// COD chỉ áp dụng cho đơn giá trị thấp — chỉnh theo chính sách thật.
export const COD_MAX = 100_000_000;

export const SALONS = [
    'Hanoi Heritage Boutique — 55 Tràng Tiền, Hoàn Kiếm, Hà Nội',
    'Genève Flagship Salon — 40 Rue du Rhône, Genève',
];

// TODO: thay bằng thông tin tài khoản thật.
export const BANK = { bank: 'Ngân hàng (cập nhật)', holder: 'HORLOGE GENEVE VIETNAM CO., LTD', number: '0000000000' };

export type CheckoutValues = {
    fullName: string; phone: string; email: string;
    province: string; district: string; ward: string; address: string; note: string;
    delivery: DeliveryId; salon: string; payment: PaymentId; agree: boolean;
};
export type CheckoutErrors = Partial<Record<keyof CheckoutValues, string>>;

export const isMetro = (province: string) => /ha noi|ho chi minh|hcm|sai gon/.test(norm(province));

// Dùng chung ở client và server.
export function validateCheckout(v: CheckoutValues, total: number): CheckoutErrors {
    const e: CheckoutErrors = {};
    if (v.fullName.trim().length < 2) e.fullName = 'Vui lòng nhập họ và tên.';
    if (!/^(0|\+84)[0-9]{9}$/.test(v.phone.replace(/[\s.-]/g, ''))) e.phone = 'Số điện thoại không hợp lệ.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email.trim())) e.email = 'Email không hợp lệ.';
    if (v.delivery !== 'pickup') {
        if (!v.province.trim()) e.province = 'Nhập tỉnh / thành phố.';
        if (!v.district.trim()) e.district = 'Nhập quận / huyện.';
        if (!v.ward.trim()) e.ward = 'Nhập phường / xã.';
        if (!v.address.trim()) e.address = 'Nhập địa chỉ chi tiết.';
        if (v.delivery === 'express' && v.province.trim() && !isMetro(v.province)) e.province = 'Hỏa tốc chỉ áp dụng tại Hà Nội và TP.HCM.';
    }
    if (v.payment === 'cod' && total > COD_MAX) e.payment = 'Đơn giá trị này không áp dụng thanh toán COD.';
    if (!v.agree) e.agree = 'Bạn cần đồng ý với điều khoản để đặt hàng.';
    return e;
}