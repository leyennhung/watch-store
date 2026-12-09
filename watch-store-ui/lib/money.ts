// Tỷ giá & quy tắc giá hiển thị. Đây chỉ là giá trị hiển thị (demo) —
// số tiền thanh toán thật PHẢI được tính lại và xác thực ở server.
export const USD_RATE = 25_500;
export const MEMBER_RATE = 0.02; // đặc quyền Hội viên
export const COUPONS: Record<string, number> = { HORLOGE5: 0.05 }; // demo — kiểm tra mã ở server

const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
export const formatUSD = (vnd: number) => usd.format(vnd / USD_RATE);