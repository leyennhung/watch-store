import { SHIPPING, type DeliveryId } from '@/lib/checkout';

export default function ShippingMethods({ value, onChange }: { value: DeliveryId; onChange: (v: DeliveryId) => void }) {
    return (
        <div role="radiogroup" aria-label="Phương thức giao hàng" className="grid gap-3 sm:grid-cols-3">
            {SHIPPING.map((s) => {
                const on = value === s.id;
                return (
                    <label key={s.id} className={`flex cursor-pointer flex-col rounded-lg border p-4 text-left transition ${on ? 'border-[#9a7b3c] bg-[#9a7b3c]/5 ring-1 ring-[#9a7b3c]' : 'border-stone-200 bg-white hover:border-stone-400'}`}>
                        <input type="radio" name="delivery" value={s.id} checked={on} onChange={() => onChange(s.id)} className="sr-only" />
                        <span className="flex items-start justify-between">
                            <span className="text-sm font-semibold text-[#0f1f3d]">{s.title}</span>
                            <span className={`mt-0.5 h-3.5 w-3.5 rounded-full border ${on ? 'border-[#9a7b3c] bg-[#9a7b3c]' : 'border-stone-300'}`} />
                        </span>
                        <span className="mt-1 text-[11px] leading-relaxed text-stone-500">{s.desc}</span>
                        <span className="mt-3 flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider">
                            <span className="text-stone-400">{s.tag}</span>
                            <span className="text-[#9a7b3c]">{s.fee === 0 ? s.badge : `${s.fee.toLocaleString('vi-VN')} ₫`}</span>
                        </span>
                    </label>
                );
            })}
        </div>
    );
}