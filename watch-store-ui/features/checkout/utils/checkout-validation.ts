import type { ShippingAddressRequest } from '../types/shipping.type';
// kiểm tra thông tin Checkout
export const EMPTY_CHECKOUT_ADDRESS: ShippingAddressRequest = {
  recipientName: '',
  recipientPhone: '',
  recipientEmail: '',
  provinceId: 0,
  districtId: 0,
  wardCode: '',
  addressDetail: '',
};

// Chuẩn hóa thông tin trước khi gửi Backend.
export function normalizeCheckoutAddress(
  address: ShippingAddressRequest,
): ShippingAddressRequest {
  return {
    ...address,
    recipientName: address.recipientName.trim(),
    recipientPhone: address.recipientPhone.trim(),
    recipientEmail: address.recipientEmail?.trim() || null,
    wardCode: address.wardCode.trim(),
    addressDetail: address.addressDetail.trim(),
  };
}

// Kiểm tra thông tin nhận hàng.
export function validateCheckoutAddress(
  address: ShippingAddressRequest,
): string | null {
  const normalized = normalizeCheckoutAddress(address);

  if (!normalized.recipientName) {
    return 'Vui lòng nhập họ và tên người nhận.';
  }

  if (normalized.recipientName.length > 150) {
    return 'Tên người nhận không được vượt quá 150 ký tự.';
  }

  if (!/^(0|\+84)[0-9]{9}$/.test(normalized.recipientPhone)) {
    return 'Số điện thoại không hợp lệ.';
  }

  if (
    normalized.recipientEmail &&
    (
      normalized.recipientEmail.length > 255 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized.recipientEmail)
    )
  ) {
    return 'Email không hợp lệ.';
  }

  if (normalized.provinceId <= 0) {
    return 'Vui lòng chọn tỉnh/thành phố.';
  }

  if (normalized.districtId <= 0) {
    return 'Vui lòng chọn quận/huyện.';
  }

  if (!normalized.wardCode) {
    return 'Vui lòng chọn phường/xã.';
  }

  if (!normalized.addressDetail) {
    return 'Vui lòng nhập địa chỉ chi tiết.';
  }

  if (normalized.addressDetail.length > 500) {
    return 'Địa chỉ không được vượt quá 500 ký tự.';
  }

  return null;
}

// Kiểm tra báo giá còn hiệu lực hay không.
export function isQuoteExpired(expiresAt: string): boolean {
  const timestamp = Date.parse(expiresAt);

  return !Number.isFinite(timestamp) || timestamp <= Date.now();
}