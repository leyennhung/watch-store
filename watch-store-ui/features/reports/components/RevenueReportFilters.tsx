import { useState, type FormEvent } from 'react';
import { useQuery } from '@tanstack/react-query';
import { brandService } from '@/features/brand/services/brand.service';
import { categoryService } from '@/features/categories/services/category.service';
import type { RevenueFilters } from '../types/revenue-report.type';
import { reportPanelClass } from '../utils/revenue-display';

const field = 'w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm focus-visible:outline-[#9a7b3c]';
const presets = [
  ['today', 'Hôm nay'], ['week', '7 ngày'], ['recent', '30 ngày'], ['month', 'Tháng này'], ['year', 'Năm nay'],
] as const;
type Preset = (typeof presets)[number][0];
const dateFormatter = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Ho_Chi_Minh', year: 'numeric', month: '2-digit', day: '2-digit' });

function dateRange(preset: Preset) {
  const to = dateFormatter.format(new Date());
  if (preset === 'today') return { from: to, to };
  if (preset === 'month') return { from: to.slice(0, 7) + '-01', to };
  if (preset === 'year') return { from: to.slice(0, 4) + '-01-01', to };
  const start = new Date(to + 'T00:00:00Z');
  start.setUTCDate(start.getUTCDate() - (preset === 'week' ? 6 : 29));
  return { from: start.toISOString().slice(0, 10), to };
}

export function initialRevenueFilters(): RevenueFilters {
  return { ...dateRange('recent'), brandId: '', categoryId: '' };
}

export default function RevenueReportFilters({ userId, initialFilters, onApply }: {
  userId: string | null;
  initialFilters: RevenueFilters;
  onApply: (filters: RevenueFilters) => void;
}) {
  const [filters, setFilters] = useState(initialFilters);
  const [preset, setPreset] = useState<Preset | null>('recent');
  const [filterError, setFilterError] = useState('');
  const brands = useQuery({ queryKey: ['revenue-brand-options', userId], queryFn: brandService.getAllBrands });
  const categories = useQuery({ queryKey: ['revenue-category-options', userId], queryFn: categoryService.getAllCategories });

  function apply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const days = (Date.parse(filters.to) - Date.parse(filters.from)) / 86400000 + 1;
    if (!(days >= 1 && days <= 366)) {
      setFilterError('Chọn khoảng ngày từ 1 đến 366 ngày.');
      return;
    }
    setFilterError('');
    onApply(filters);
  }

  return (
    <section className={reportPanelClass} aria-label="Bộ lọc báo cáo">
      <div className="mb-4 flex flex-wrap gap-2">
        {presets.map(([key, label]) => (
          <button type="button" key={key} aria-pressed={preset === key}
            className={'rounded-md px-3 py-2 text-xs font-semibold ' +
              (preset === key ? 'bg-[#0f1f3d] text-white' : 'bg-[#f4efe4] text-stone-700 hover:bg-[#ede5d4]')}
            onClick={() => {
              setPreset(key);
              setFilterError('');
              setFilters(current => ({ ...current, ...dateRange(key) }));
            }}>{label}</button>
        ))}
      </div>
      <form onSubmit={apply} className="grid items-end gap-3 sm:grid-cols-2 xl:grid-cols-[repeat(4,minmax(0,1fr))_auto]">
        {([['from', 'Từ ngày'], ['to', 'Đến ngày']] as const).map(([key, label]) => (
          <label key={key} className="min-w-0 space-y-1 text-xs font-semibold">{label}
            <input type="date" required className={field} value={filters[key]}
              onChange={event => { setPreset(null); setFilters({ ...filters, [key]: event.target.value }); }} />
          </label>
        ))}
        <label className="min-w-0 space-y-1 text-xs font-semibold">Thương hiệu
          <select value={filters.brandId} className={field} disabled={brands.isPending || brands.isError}
            onChange={event => setFilters({ ...filters, brandId: event.target.value })}>
            <option value="">{brands.isPending ? 'Đang tải…' : 'Tất cả thương hiệu'}</option>
            {brands.data?.map(brand => <option key={brand.id} value={brand.id}>{brand.name}</option>)}
          </select>
        </label>
        <label className="min-w-0 space-y-1 text-xs font-semibold">Danh mục
          <select value={filters.categoryId} className={field} disabled={categories.isPending || categories.isError}
            onChange={event => setFilters({ ...filters, categoryId: event.target.value })}>
            <option value="">{categories.isPending ? 'Đang tải…' : 'Tất cả danh mục'}</option>
            {categories.data?.map(category => <option key={category.id} value={category.id}>{category.name}</option>)}
          </select>
        </label>
        <button type="submit" className="rounded-md bg-[#0f1f3d] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#16305c]">Áp dụng</button>
      </form>
      {(brands.isError || categories.isError) && <p role="alert" className="mt-3 text-xs text-red-700">
        Không tải được một số bộ lọc.{' '}
        <button type="button" className="underline" onClick={() => {
          if (brands.isError) void brands.refetch();
          if (categories.isError) void categories.refetch();
        }}>Thử lại</button>
      </p>}
      {filterError && <p role="alert" className="mt-3 text-sm text-red-700">{filterError}</p>}
    </section>
  );
}
