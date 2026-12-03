const TIME_ZONE = 'Asia/Ho_Chi_Minh';

const currencyFormatter = new Intl.NumberFormat('vi-VN', {
  style: 'currency',
  currency: 'VND',
  maximumFractionDigits: 0,
});

const dateFormatter = new Intl.DateTimeFormat('vi-VN', {
  timeZone: TIME_ZONE,
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

// Định dạng tiền Việt Nam.
export function formatOrderPrice(value: number): string {
  return currencyFormatter.format(value);
}

// Chuẩn hóa thời gian LocalDateTime từ Backend.
export function parseOrderDate(value?: string | null): Date | null {
  if (!value) return null;

  const normalized = value.trim().replace(' ', 'T');

  const hasTimezone = /(?:Z|[+-]\d{2}:?\d{2})$/i.test(normalized);

  const date = new Date(
    hasTimezone ? normalized : `${normalized}+07:00`,
  );

  return Number.isNaN(date.getTime()) ? null : date;
}

// Hiển thị ngày giờ theo múi giờ Việt Nam.
export function formatOrderDate(value?: string | null): string {
  const date = parseOrderDate(value);
  return date ? dateFormatter.format(date) : '—';
}

// Hiển thị các thuộc tính snapshot của variant.
export function formatOrderAttributes(
  attributes: Record<string, unknown>[],
): string {
  if (!Array.isArray(attributes)) return '';

  return attributes
    .map((attribute) => {
      if (!attribute || typeof attribute !== 'object') return '';

      const name = attribute.attributeName ?? attribute.name;
      const value =
        attribute.valueName ??
        attribute.attributeValueName ??
        attribute.value;

      if (typeof value !== 'string' && typeof value !== 'number') {
        return '';
      }

      return typeof name === 'string' && name
        ? `${name}: ${value}`
        : String(value);
    })
    .filter(Boolean)
    .join(' · ');
}

// Định dạng ngày bảo hành dạng LocalDate từ Backend.
export function formatWarrantyDate(value?: string | null,): string {
  if (!value) return '—';
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return '—';
  const [, year, month, day] = match;
  return `${day}/${month}/${year}`;
}