import type { ReactNode } from 'react';
import { RotateCcw, Search } from 'lucide-react';

export const ADMIN_FILTER_ROW = 'flex flex-wrap items-center gap-2.5';
export const ADMIN_FILTER_FIELD = 'h-10 min-w-0 w-full rounded-lg border border-stone-300 bg-white px-3 text-xs text-stone-700 outline-none focus:border-[#9a7b3c] focus:ring-1 focus:ring-[#9a7b3c] sm:w-40';
export const ADMIN_FILTER_INPUT = 'h-full w-full min-w-0 bg-transparent text-xs font-normal outline-none';

export function AdminFilterSearch({ children }: { children: ReactNode }) {
  return (
    <label className="flex h-10 min-w-0 basis-full items-center gap-2 rounded-lg border border-stone-300 bg-white px-3 focus-within:border-[#9a7b3c] focus-within:ring-1 focus-within:ring-[#9a7b3c] md:min-w-52 md:flex-1 md:basis-52">
      <Search size={16} aria-hidden="true" className="shrink-0 text-stone-500" />
      {children}
    </label>
  );
}

export function AdminFilterReset({ onClick, disabled }: { onClick: () => void; disabled?: boolean }) {
  return (
    <button type="button" onClick={onClick} disabled={disabled}
      className="inline-flex h-10 w-full shrink-0 items-center justify-center gap-2 rounded-lg border border-stone-300 bg-white px-3 text-xs font-semibold text-[#0f1f3d] hover:bg-stone-50 focus-visible:outline-2 focus-visible:outline-[#9a7b3c] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto">
      <RotateCcw size={14} aria-hidden="true" />
      Đặt lại
    </button>
  );
}

export default function AdminFilterPanel({ children, className = '' }: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <section aria-label="Tìm kiếm và bộ lọc" className={`min-w-0 rounded-xl border border-stone-200 bg-white p-4 ${className}`}>
      {children}
    </section>
  );
}
