'use client';
import { useId, useState, type InputHTMLAttributes, type ReactNode } from 'react';
import { EyeIcon, EyeOffIcon } from './icons';

export const inputCls =
  'w-full rounded bg-[#f3efe6] px-4 py-3 text-sm text-stone-800 outline-none placeholder:text-stone-400 focus:ring-1 focus:ring-[#9a7b3c] aria-[invalid=true]:ring-1 aria-[invalid=true]:ring-red-500';

export function Field({ label, required, error, aside, htmlFor, children }: {
  label: string; required?: boolean; error?: string; aside?: ReactNode; htmlFor: string; children: ReactNode;
}) {
  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <label htmlFor={htmlFor} className="text-[10px] font-semibold uppercase tracking-[0.15em] text-stone-700">
          {label} {required && <span className="text-[#9a7b3c]">*</span>}
        </label>
        {aside}
      </div>
      {children}
      {error && <p id={`${htmlFor}-err`} role="alert" className="mt-1 text-[11px] text-red-600">{error}</p>}
    </div>
  );
}

export function IconInput({ icon, invalid, id, ...rest }: InputHTMLAttributes<HTMLInputElement> & { icon?: ReactNode; invalid?: boolean; id: string }) {
  return (
    <div className="relative">
      {icon && <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-stone-400">{icon}</span>}
      <input id={id} aria-invalid={invalid} aria-describedby={invalid ? `${id}-err` : undefined}
        className={`${inputCls} ${icon ? 'pl-11' : ''}`} {...rest} />
    </div>
  );
}

export function PasswordInput({ icon, invalid, id, ...rest }: InputHTMLAttributes<HTMLInputElement> & { icon?: ReactNode; invalid?: boolean; id?: string }) {
  const auto = useId();
  const uid = id ?? auto;
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      {icon && <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-stone-400">{icon}</span>}
      <input id={uid} type={show ? 'text' : 'password'} aria-invalid={invalid} aria-describedby={invalid ? `${uid}-err` : undefined}
        className={`${inputCls} pr-11 ${icon ? 'pl-11' : ''}`} {...rest} />
      <button type="button" onClick={() => setShow(!show)} aria-label={show ? 'Ẩn mật mã' : 'Hiện mật mã'} aria-pressed={show}
        className="absolute right-4 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700">
        {show ? <EyeOffIcon /> : <EyeIcon />}
      </button>
    </div>
  );
}