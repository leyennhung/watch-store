import { ShieldCheck, ShieldAlert, Watch } from 'lucide-react';
import type { WarrantyLookupResponse } from '../types/warranty.type';
import { WARRANTY_STATUS, formatWarrantyDate } from '../utils/warranty-status';

export default function WarrantyLookupResult({
  data,
}: {
  data: WarrantyLookupResponse;
}) {
  const state = WARRANTY_STATUS[data.warrantyStatus];
  const Icon = data.warrantyStatus === 'ACTIVE' ? ShieldCheck : ShieldAlert;

  const duration = data.warrantyDuration != null && data.warrantyUnit
    ? `${data.warrantyDuration} ${data.warrantyUnit === 'YEAR' ? 'năm' : 'tháng'}`
    : '—';

  const fields = [
    ['Thời hạn bảo hành', duration],
    ['Thời gian còn lại', data.remainingDays == null ? '—' : `${data.remainingDays} ngày`],
    ['Ngày kích hoạt', formatWarrantyDate(data.warrantyStartDate)],
    ['Ngày hết hạn', formatWarrantyDate(data.warrantyEndDate)],
  ];

  return (
    <section aria-live="polite" className="space-y-5 rounded-xl border border-stone-200 bg-white p-5 sm:p-7">
      <div className={`flex items-start gap-3 rounded-lg p-4 ${state.style}`}>
        <Icon size={25} className="shrink-0"/>
        <div>
          <h2 className="font-semibold">{state.label}</h2>
          <p className="mt-1 text-sm">{state.note}</p>
        </div>
      </div>

      {/* Backend chỉ trả thông tin sản phẩm khi xác minh được giao dịch hợp lệ. */}
      {data.productName && (
        <>
          <div className="flex items-center gap-4 border-b border-stone-100 pb-5">
            <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-stone-50">
              {data.imageUrl && /^https?:\/\//i.test(data.imageUrl) ? (
                <img
                  src={data.imageUrl}
                  alt={data.productName}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-contain"
                />
              ) : (
                <Watch size={36} className="text-stone-400"/>
              )}
            </div>

            <div className="min-w-0">
              <h3 className="break-words text-lg font-semibold text-[#101d32]">
                {data.productName}
              </h3>

              {data.sku && (
                <p className="mt-1 break-all text-sm text-stone-500">SKU: {data.sku}</p>
              )}

              {data.serialNumber && (
                <p className="mt-1 break-all text-sm text-stone-500">Serial: {data.serialNumber}</p>
              )}
            </div>
          </div>

          <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {fields.map(([label, value]) => (
              <div key={label} className="rounded-lg bg-stone-50 p-4">
                <dt className="text-sm text-stone-500">{label}</dt>
                <dd className="mt-1 font-semibold text-[#101d32]">{value}</dd>
              </div>
            ))}
          </dl>

          {data.warrantyDescription && (
            <div>
              <h3 className="font-semibold text-[#101d32]">Chính sách bảo hành</h3>
              <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-relaxed text-stone-600">
                {data.warrantyDescription}
              </p>
            </div>
          )}
        </>
      )}
    </section>
  );
}