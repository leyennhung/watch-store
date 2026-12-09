import type { WarrantyStatus } from '../types/warranty.type';

export const WARRANTY_STATUS: Record<
  WarrantyStatus,
  { label: string; style: string; note: string }
> = {
  ACTIVE: {
    label: 'Còn bảo hành',
    style: 'bg-green-50 text-green-800',
    note: 'Thời hạn còn hiệu lực; cửa hàng sẽ kiểm tra phạm vi bảo hành thực tế.',
  },
  EXPIRED: {
    label: 'Hết hạn bảo hành',
    style: 'bg-red-50 text-red-800',
    note: 'Vui lòng liên hệ cửa hàng để được hỗ trợ.',
  },
  NOT_FOUND: {
    label: 'Không tìm thấy serial',
    style: 'bg-gray-100 text-gray-700',
    note: 'Vui lòng kiểm tra lại số serial.',
  },
  NOT_ACTIVATED: {
    label: 'Chưa kích hoạt bảo hành',
    style: 'bg-amber-50 text-amber-800',
    note: 'Chưa có thông tin bảo hành được kích hoạt.',
  },
  NO_WARRANTY: {
    label: 'Không có bảo hành',
    style: 'bg-gray-100 text-gray-700',
    note: 'Sản phẩm không có thời hạn bảo hành được ghi nhận.',
  },
  REVOKED: {
    label: 'Bảo hành không còn hiệu lực',
    style: 'bg-red-50 text-red-800',
    note: 'Vui lòng liên hệ cửa hàng để xác minh.',
  },
  UNAVAILABLE: {
    label: 'Chưa thể xác minh bảo hành',
    style: 'bg-amber-50 text-amber-800',
    note: 'Vui lòng liên hệ cửa hàng để kiểm tra thông tin.',
  },
};

export function formatWarrantyDate(value?: string | null) {
  return value && /^\d{4}-\d{2}-\d{2}$/.test(value)
    ? value.split('-').reverse().join('/')
    : '—';
}