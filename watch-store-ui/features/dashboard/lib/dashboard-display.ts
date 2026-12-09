import type { DashboardDateRange } from '../types/dashboard.type';

export const panelClass = 'min-w-0 rounded-xl border border-stone-200 bg-white p-4 sm:p-5';
export const dashboardCount = new Intl.NumberFormat('vi-VN');
export const dashboardDate = (value: string) => value.slice(0, 10).split('-').reverse().join('/');

const storeDate = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Asia/Ho_Chi_Minh', year: 'numeric', month: '2-digit', day: '2-digit',
});

export const datePresets = [
  ['today', 'Hôm nay'], ['week', '7 ngày'], ['recent', '30 ngày'], ['month', 'Tháng này'],
] as const;

export type DatePreset = (typeof datePresets)[number][0];

export function dashboardRange(preset: DatePreset): DashboardDateRange {
  const to = storeDate.format(new Date());
  if (preset === 'today') return { from: to, to };
  if (preset === 'month') return { from: to.slice(0, 7) + '-01', to };
  const start = new Date(to + 'T00:00:00Z');
  start.setUTCDate(start.getUTCDate() - (preset === 'week' ? 6 : 29));
  return { from: start.toISOString().slice(0, 10), to };
}
