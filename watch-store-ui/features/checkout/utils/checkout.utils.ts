export function parseCartItemIds(value: string | null): number[] {
  if (!value) return [];
  const parts = value.split(',').map(item => item.trim());
  if (parts.some(item => !/^[1-9]\d*$/.test(item))) {
    return [];
  }
  const ids = parts.map(Number);
  if (ids.some(id => !Number.isSafeInteger(id) || id <= 0)) {
    return [];
  }
  return [...new Set(ids)];
}