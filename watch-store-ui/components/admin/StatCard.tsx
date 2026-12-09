type StatCardProps = {
  label: string;
  value: string | number;
  unit?: string;
  foot: string;
  tone?: string;
  valueSize?: string;
};

export default function StatCard({
  label,
  value,
  unit = '',
  foot,
  tone = 'text-[#0f1f3d]',
  valueSize = 'text-3xl',
}: StatCardProps) {
  return (
    <div className="rounded-xl border border-stone-200 bg-white p-4">
      <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-stone-500">
        {label}
      </p>

      <p className={`mt-2 font-display ${valueSize} ${tone}`}>
        {typeof value === 'number'
          ? value.toLocaleString('vi-VN')
          : value}{' '}

        <span className="font-sans text-xs font-normal text-stone-500">
          {unit}
        </span>
      </p>

      <p className="mt-3 border-t border-stone-100 pt-2 text-[11px] text-stone-500">
        {foot}
      </p>
    </div>
  );
}
