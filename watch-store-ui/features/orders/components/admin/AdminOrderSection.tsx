import type { ReactNode } from 'react';

type Props = {
  eyebrow: string;
  title: string;
  action?: ReactNode;
  children: ReactNode;
};

export default function AdminOrderSection({ eyebrow, title, action, children }: Props) {
  return (
    <section className="min-w-0 rounded-xl border border-stone-200 bg-white p-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#9a7b3c]">{eyebrow}</p>
          <h2 className="mt-1 font-display text-xl text-[#0f1f3d]">{title}</h2>
        </div>
        {action}
      </div>

      <div className="mt-4">{children}</div>
    </section>
  );
}

export function AdminOrderInfo({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="text-[10px] text-stone-400">{label}</dt>
      <dd className="mt-1 break-words text-xs font-medium leading-relaxed text-stone-700">{children}</dd>
    </div>
  );
}