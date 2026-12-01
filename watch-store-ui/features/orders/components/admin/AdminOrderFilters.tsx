'use client';

import { useState, type FormEvent } from 'react';
import { Search, RotateCcw } from 'lucide-react';
import type { AdminOrderFilterParams } from '../../types/order-admin.type';
import type { PaymentMethod, PaymentStatus } from '@/features/payment/types/payment.type';
import { ADMIN_ORDER_TABS, ADMIN_PAYMENT_STATUS, ADMIN_PAYMENT_METHOD, type AdminOrderTab } from '../../utils/admin-order-status';

type Props = {
  tab: AdminOrderTab;
  filters: AdminOrderFilterParams;
  onTabChange: (tab: AdminOrderTab) => void;
  onChange: (values: Partial<AdminOrderFilterParams>) => void;
  onReset: () => void;
};

const input = 'min-w-0 rounded-md border border-stone-300 bg-white px-3 py-2.5 text-xs text-stone-700 outline-none focus:border-[#9a7b3c]';
const label = 'mb-1.5 block text-[10px] font-semibold uppercase tracking-wider text-stone-500';

export default function AdminOrderFilters({ tab, filters, onTabChange, onChange, onReset }: Props) {
  const [keyword, setKeyword] = useState(filters.q ?? '');

  function handleSearch(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    onChange({ q: keyword.trim() || undefined });
  }

  function handleReset() {
    setKeyword('');
    onReset();
  }

  return (
    <div>
      {/* Tab trạng thái đơn hàng */}
      <div className="flex gap-1 overflow-x-auto border-b border-stone-200 p-3">
        {ADMIN_ORDER_TABS.map(t => (
          <button key={t.value} type="button" aria-pressed={tab === t.value} onClick={() => onTabChange(t.value)}
            className={`shrink-0 whitespace-nowrap rounded-md px-3 py-2.5 text-xs transition-colors ${tab === t.value ? 'bg-[#0f1f3d] font-semibold text-white' : 'text-stone-600 hover:bg-[#f6f2e9]'}`}>
            {t.label}
          </button>
        ))}
      </div>

      <div className="space-y-3 border-b border-stone-200 p-4">
        {/* Tìm kiếm và sắp xếp */}
        <div className="flex flex-wrap items-end gap-3">
          <form onSubmit={handleSearch} className="min-w-[220px] flex-1">
            <label htmlFor="order-search" className={label}>Tìm kiếm đơn hàng</label>
            <div className="flex overflow-hidden rounded-md border border-stone-300 focus-within:border-[#9a7b3c]">
              <div className="flex min-w-0 flex-1 items-center gap-2 px-3">
                <Search size={16} className="shrink-0 text-stone-400" />
                <input id="order-search" value={keyword} onChange={e => setKeyword(e.target.value)}
                  placeholder="Mã đơn, tên khách hàng, số điện thoại..." className="w-full bg-transparent py-2.5 text-xs outline-none" />
              </div>
              <button type="submit" className="bg-[#0f1f3d] px-4 text-xs font-medium text-white hover:bg-[#203354]">Tìm kiếm</button>
            </div>
          </form>

          <div>
            <label htmlFor="order-sort" className={label}>Sắp xếp</label>
            <select id="order-sort" value={filters.sort ?? 'newest'} onChange={e => onChange({ sort: e.target.value as AdminOrderFilterParams['sort'] })} className={input}>
              <option value="newest">Mới nhất</option>
              <option value="oldest">Cũ nhất</option>
            </select>
          </div>
        </div>

        {/* Bộ lọc nâng cao */}
        <div className="grid items-end gap-3 sm:grid-cols-2 xl:grid-cols-[1fr_1fr_1fr_1fr_auto]">
          <div>
            <label htmlFor="order-method" className={label}>Phương thức thanh toán</label>
            <select id="order-method" value={filters.paymentMethod ?? ''} onChange={e => onChange({ paymentMethod: (e.target.value || undefined) as PaymentMethod | undefined })} className={`${input} w-full`}>
              <option value="">Tất cả phương thức</option>
              {Object.entries(ADMIN_PAYMENT_METHOD).map(([value, text]) => <option key={value} value={value}>{text}</option>)}
            </select>
          </div>

          <div>
            <label htmlFor="order-payment-status" className={label}>Trạng thái thanh toán</label>
            <select id="order-payment-status" value={filters.paymentStatus ?? ''} onChange={e => onChange({ paymentStatus: (e.target.value || undefined) as PaymentStatus | undefined })} className={`${input} w-full`}>
              <option value="">Tất cả trạng thái</option>
              {Object.entries(ADMIN_PAYMENT_STATUS).map(([value, config]) => <option key={value} value={value}>{config.label}</option>)}
            </select>
          </div>

          <div>
            <label htmlFor="order-from" className={label}>Từ ngày</label>
            <input id="order-from" type="date" value={filters.fromDate ?? ''} max={filters.toDate || undefined}
              onChange={e => onChange({ fromDate: e.target.value || undefined })} className={`${input} w-full`} />
          </div>

          <div>
            <label htmlFor="order-to" className={label}>Đến ngày</label>
            <input id="order-to" type="date" value={filters.toDate ?? ''} min={filters.fromDate || undefined}
              onChange={e => onChange({ toDate: e.target.value || undefined })} className={`${input} w-full`} />
          </div>

          <button type="button" onClick={handleReset} className="flex items-center justify-center gap-2 rounded-md border border-stone-300 px-4 py-2.5 text-xs font-medium text-stone-600 hover:bg-[#f6f2e9]">
            <RotateCcw size={14} /> Đặt lại
          </button>
        </div>
      </div>
    </div>
  );
}