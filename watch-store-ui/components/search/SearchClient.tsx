'use client';
import { useMemo, useState } from 'react';
import type { Product } from '@/types/watch';
import FilterSidebar from './FilterSidebar';
import ResultCard from './ResultCard';
import CompareBar from './CompareBar';
import { availableQty } from '@/lib/format';
import { SORTS, bounds, defaultFilters, matches, sortProducts, toggle, type Filters } from '@/lib/search';

const PAGE_SIZE = 6;
const MAX_COMPARE = 3;

const suggestions = [
  { label: 'Calibre H-101 Squelette', q: 'Squelette' },
  { label: 'Tourbillon', q: 'Tourbillon' },
  { label: 'Vàng hồng 18K Rose Gold', q: 'Vàng hồng' },
  { label: 'Chống nước 300m', q: '300m' },
  { label: 'Sapphire', q: 'Sapphire' },
];

const quick: { t: string; d: string; icon: string; patch: Partial<Filters> }[] = [
  { t: 'Đeo hàng ngày & đi làm', d: 'Mỏng nhẹ, thanh lịch', icon: '◔', patch: { maxThick: 11.5 } },
  { t: 'Thể thao & bơi lặn', d: 'Chống nước 300m', icon: '≋', patch: { minWater: 300 } },
  { t: 'Sự kiện sang trọng', d: 'Mặt số lộ cơ Skeleton', icon: '✦', patch: { features: ['skeleton'] } },
  { t: 'Size tay vừa', d: 'Mặt số 39mm – 41mm', icon: '◎', patch: { sizes: [39, 41] } },
];

export default function SearchClient({ products, initialQuery = '' }: { products: Product[]; initialQuery?: string }) {
  const b = useMemo(() => bounds(products), [products]);
  const [f, setF] = useState<Filters>(() => defaultFilters(b, initialQuery));
  const [draft, setDraft] = useState(initialQuery);
  const [sort, setSort] = useState('newest');
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [page, setPage] = useState(1);
  const [compare, setCompare] = useState<string[]>([]);

  const update = (patch: Partial<Filters>) => { setF((x) => ({ ...x, ...patch })); setPage(1); };
  const reset = () => { setF(defaultFilters(b)); setDraft(''); setPage(1); };
  const runSearch = (q: string) => { setDraft(q); update({ q }); };

  const result = useMemo(() => sortProducts(products.filter((p) => matches(p, f)), sort), [products, f, sort]);
  const pages = Math.max(1, Math.ceil(result.length / PAGE_SIZE));
  const cur = Math.min(page, pages);
  const shown = result.slice((cur - 1) * PAGE_SIZE, cur * PAGE_SIZE);
  const ready = products.filter((p) => availableQty(p) > 0 && p.status !== 'OUT_OF_STOCK').length;
  const compareItems = compare.map((id) => products.find((p) => p.id === id)).filter(Boolean) as Product[];

  return (
    <div className={compare.length ? 'pb-24' : ''}>
      {/* HERO */}
      <section className="bg-gradient-to-b from-[#f7f2e8] to-[#fbf8f2]">
        <div className="mx-auto max-w-6xl px-6 pb-8 pt-12">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#9a7b3c]">● Đồng hồ cao cấp · Genève</p>
              <h1 className="mt-3 font-display text-4xl text-[#0f1f3d] md:text-5xl">Tìm Kiếm &amp; Bộ Lọc Đồng Hồ</h1>
              <p className="mt-3 max-w-lg text-sm leading-relaxed text-stone-600">
                Khám phá các mẫu đồng hồ Thụy Sĩ chính hãng phù hợp với phong cách của bạn. Lọc nhanh theo tính năng, chất liệu vỏ, kích thước mặt và tầm giá.
              </p>
            </div>
            <div className="rounded-lg border border-stone-200 bg-white px-4 py-3 text-xs">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-[#9a7b3c]">Trạng thái sản phẩm</p>
              <p className="mt-1 font-medium text-[#0f1f3d]">{ready} mẫu sẵn sàng giao ngay</p>
            </div>
          </div>

          <form onSubmit={(e) => { e.preventDefault(); runSearch(draft); }}
            className="mt-8 flex items-center gap-3 rounded-xl border border-stone-200 bg-white p-2 shadow-sm">
            <span className="pl-3 text-stone-400">⌕</span>
            <input value={draft} onChange={(e) => setDraft(e.target.value)}
              placeholder="Tìm kiếm theo tên mẫu đồng hồ, chất liệu vỏ, tính năng hoặc mã sản phẩm..."
              className="min-w-0 flex-1 bg-transparent py-3 text-sm outline-none placeholder:text-stone-400" />
            <button className="rounded-lg bg-[#0f1f3d] px-6 py-3 text-xs font-semibold uppercase tracking-wider text-white">Tìm kiếm →</button>
          </form>

          <div className="mt-4 flex flex-wrap items-center gap-2 text-[11px]">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-stone-500">Gợi ý thịnh hành:</span>
            {suggestions.map((s) => (
              <button key={s.label} onClick={() => runSearch(s.q)} className="rounded-full border border-stone-200 bg-white px-3 py-1 text-stone-600 hover:border-[#9a7b3c]">{s.label}</button>
            ))}
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {quick.map((c) => (
              <button key={c.t} onClick={() => update(c.patch)}
                className="flex items-center gap-3 rounded-lg border border-stone-200 bg-white/70 p-3 text-left hover:border-[#9a7b3c]">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#9a7b3c]/10 text-[#9a7b3c]">{c.icon}</span>
                <span><b className="block text-xs text-[#0f1f3d]">{c.t}</b><span className="text-[11px] text-stone-500">{c.d}</span></span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* BODY */}
      <section className="mx-auto grid max-w-6xl gap-6 px-6 py-10 lg:grid-cols-[240px_1fr]">
        <FilterSidebar products={products} f={f} b={b} update={update} reset={reset} />

        <div>
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-stone-200 bg-white px-4 py-3">
            <div>
              <p className="text-sm font-semibold text-[#0f1f3d]"><span className="font-display text-2xl">{result.length}</span> Mẫu đồng hồ phù hợp</p>
              <p className="text-[10px] text-stone-400">Tồn kho cập nhật theo thời gian thực</p>
            </div>
            <div className="flex items-center gap-3 text-xs">
              <div className="flex overflow-hidden rounded border border-stone-200">
                {(['grid', 'list'] as const).map((v) => (
                  <button key={v} onClick={() => setView(v)} aria-label={v === 'grid' ? 'Dạng lưới' : 'Dạng danh sách'}
                    className={`px-3 py-1.5 ${view === v ? 'bg-[#0f1f3d] text-white' : 'text-stone-500'}`}>{v === 'grid' ? '▦' : '☰'}</button>
                ))}
              </div>
              <label className="flex items-center gap-2 rounded border border-stone-200 px-3 py-1.5">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-stone-500">Sắp xếp:</span>
                <select value={sort} onChange={(e) => setSort(e.target.value)} className="bg-transparent outline-none">
                  {SORTS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
                </select>
              </label>
            </div>
          </div>

          {shown.length === 0 ? (
            <div className="mt-6 rounded-xl border border-dashed border-stone-300 bg-white p-12 text-center">
              <p className="font-display text-xl text-[#0f1f3d]">Không tìm thấy mẫu phù hợp</p>
              <p className="mt-2 text-xs text-stone-500">Hãy thử nới lỏng bộ lọc hoặc đổi từ khóa tìm kiếm.</p>
              <button onClick={reset} className="mt-4 rounded bg-[#9a7b3c] px-5 py-2 text-xs font-medium text-white">Xóa bộ lọc</button>
            </div>
          ) : (
            <div className={`mt-6 grid gap-4 ${view === 'grid' ? 'sm:grid-cols-2 xl:grid-cols-3' : 'grid-cols-1'}`}>
              {shown.map((p) => (
                <ResultCard key={p.id} p={p} selected={compare.includes(p.id)} compareFull={compare.length >= MAX_COMPARE}
                  onCompare={() => setCompare((c) => toggle(c, p.id))} />
              ))}
            </div>
          )}

          <div className="mt-8 flex items-center justify-between rounded-xl border border-stone-200 bg-white px-4 py-3 text-xs">
            <span className="text-stone-500">
              Hiển thị {result.length ? (cur - 1) * PAGE_SIZE + 1 : 0}–{(cur - 1) * PAGE_SIZE + shown.length} trong tổng số {result.length} sản phẩm
            </span>
            <div className="flex items-center gap-1">
              <button disabled={cur === 1} onClick={() => setPage(cur - 1)} className="px-2 py-1 disabled:opacity-30" aria-label="Trang trước">‹</button>
              {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
                <button key={n} onClick={() => setPage(n)} aria-current={n === cur}
                  className={`h-7 w-7 rounded ${n === cur ? 'bg-[#0f1f3d] text-white' : 'hover:bg-stone-100'}`}>{n}</button>
              ))}
              <button disabled={cur === pages} onClick={() => setPage(cur + 1)} className="px-2 py-1 disabled:opacity-30" aria-label="Trang sau">›</button>
            </div>
          </div>
        </div>
      </section>

      <CompareBar items={compareItems} max={MAX_COMPARE} onClose={() => setCompare([])} />
    </div>
  );
}