import type { ReactNode } from 'react';

export default function AdminPageTitle({ children, section, className = '' }: {
  children: ReactNode;
  section: string;
  className?: string;
}) {
  return (
    <div className={className}>
      <p className="mb-1.5 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8a6a2d]">
        <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-[#b28b40]" />
        {section}
      </p>
      <h1 className="font-display text-3xl text-[#0f1f3d] md:text-4xl">
        {children}
      </h1>
    </div>
  );
}
