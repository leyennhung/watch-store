const ALLOWED_VNPAY_HOSTS = new Set([
  'sandbox.vnpayment.vn',
]);

// Kiểm tra URL thanh toán trước khi chuyển hướng.
export function validateVnpayPaymentUrl(
  paymentUrl: string,
): string {
  const url = new URL(paymentUrl);

  if (
    url.protocol !== 'https:' ||
    !ALLOWED_VNPAY_HOSTS.has(url.hostname) ||
    url.username ||
    url.password ||
    url.port ||
    url.pathname !== '/paymentv2/vpcpay.html'
  ) {
    throw new Error('URL thanh toán VNPay không hợp lệ.');
  }

  return url.href;
}

// Chuyển trình duyệt sang cổng thanh toán VNPay.
export function redirectToVnpay(
  paymentUrl: string,
): void {
  const url = validateVnpayPaymentUrl(paymentUrl);

  window.location.assign(url);
}