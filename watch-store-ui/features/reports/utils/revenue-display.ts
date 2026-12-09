export const reportPanelClass = 'min-w-0 rounded-xl border border-stone-200 bg-white p-4 shadow-sm sm:p-5';
export const reportCount = new Intl.NumberFormat('vi-VN');
export const paymentLabels: Record<string, string> = { VNPAY: 'VNPay', COD: 'COD' };
export const money = (amount: number | null) =>
  amount == null ? '—' : new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
