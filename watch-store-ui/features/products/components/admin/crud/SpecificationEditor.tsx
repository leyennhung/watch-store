'use client';

import type { AdminProductSpecificationRequest } from '@/features/products/types/product-admin.type';

type Props = {
  value: AdminProductSpecificationRequest[];
  onChange: (value: AdminProductSpecificationRequest[]) => void;
};

const inp = 'w-full rounded-lg border border-stone-200 bg-[#f6f2e9] px-3 py-2.5 text-sm outline-none focus:border-[#9a7b3c]';

export default function SpecificationEditor({ value, onChange }: Props) {
  const add = () => onChange([...value, { name: '', dataType: 'TEXT', valueText: '', valueNumber: null, unit: null }]);
  const remove = (i: number) => onChange(value.filter((_, index) => index !== i));
  const patch = (i: number, data: Partial<AdminProductSpecificationRequest>) =>
    onChange(value.map((item, index) => index === i ? { ...item, ...data } : item));

  return <div className="space-y-3">
    <div className="hidden grid-cols-[minmax(0,1fr)_100px_minmax(0,1fr)_90px_40px] gap-3 text-xs font-semibold text-stone-600 md:grid">
      <span>Tên thông số</span><span>Kiểu</span><span>Giá trị</span><span>Đơn vị</span><span />
    </div>
    {value.map((item, i) => <div key={i} className="grid grid-cols-1 gap-2 rounded-lg border border-stone-100 p-3 md:grid-cols-[minmax(0,1fr)_100px_minmax(0,1fr)_90px_40px] md:items-center md:gap-3 md:border-0 md:p-0">
      <input className={inp} aria-label={`Tên thông số ${i + 1}`} placeholder="VD: Đường kính mặt"
        value={item.name} onChange={e => patch(i, { name: e.target.value })} />
      <select className={inp} aria-label={`Kiểu thông số ${i + 1}`} value={item.dataType}
        onChange={e => {
          const dataType = e.target.value as 'TEXT' | 'NUMBER';
          patch(i, dataType === 'NUMBER'
            ? { dataType, valueText: null, valueNumber: null }
            : { dataType, valueText: '', valueNumber: null });
        }}>
        <option value="TEXT">Văn bản</option><option value="NUMBER">Số</option>
      </select>
      {item.dataType === 'NUMBER' ? <input type="number" step="any" className={inp}
        aria-label={`Giá trị thông số ${i + 1}`} placeholder="VD: 42"
        value={item.valueNumber ?? ''}
        onChange={e => patch(i, { valueNumber: e.target.value === '' ? null : Number(e.target.value), valueText: null })} />
        : <input className={inp} aria-label={`Giá trị thông số ${i + 1}`} placeholder="VD: Thép không gỉ"
          value={item.valueText ?? ''} onChange={e => patch(i, { valueText: e.target.value, valueNumber: null })} />}
      <input className={inp} aria-label={`Đơn vị thông số ${i + 1}`} placeholder="mm, g..."
        value={item.unit ?? ''} onChange={e => patch(i, { unit: e.target.value || null })} />
      <button type="button" onClick={() => remove(i)} aria-label={`Xóa thông số ${i + 1}`}
        className="min-h-10 rounded-lg border border-red-200 text-red-600 hover:bg-red-50">✕</button>
    </div>)}
    <button type="button" onClick={add}
      className="rounded-lg border border-dashed border-[#9a7b3c] px-4 py-2.5 text-xs font-semibold text-[#9a7b3c]">
      + Thêm thông số
    </button>
  </div>;
}
