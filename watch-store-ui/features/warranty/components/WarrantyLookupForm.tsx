import { Search, Loader2 } from 'lucide-react';
import type { FormEvent } from 'react';

type Props = {
  value: string;
  busy: boolean;
  error: string;
  onChange: (value: string) => void;
  onSubmit: (e: FormEvent<HTMLFormElement>) => void;
};

export default function WarrantyLookupForm({
  value, busy, error, onChange, onSubmit,
}: Props) {
  return (
    <form onSubmit={onSubmit} className="rounded-xl border border-stone-200 bg-white p-5 sm:p-7">
      <label htmlFor="warranty-serial" className="block text-sm font-semibold text-[#101d32]">
        Số serial đồng hồ
      </label>

      <div className="mt-3 flex flex-col gap-3 sm:flex-row">
        <input
          id="warranty-serial"
          value={value}
          onChange={e => onChange(e.target.value)}
          maxLength={100}
          autoComplete="off"
          spellCheck={false}
          aria-invalid={!!error}
          aria-describedby="serial-help"
          placeholder="Nhập số serial"
          className="min-w-0 flex-1 rounded-md border border-stone-300 px-4 py-3 outline-none focus:border-[#9a7b3c] focus:ring-2 focus:ring-[#9a7b3c]/20"
        />

        <button
          type="submit"
          disabled={busy || !value.trim()}
          className="flex items-center justify-center gap-2 rounded-md bg-[#101d32] px-6 py-3 text-sm font-semibold text-white hover:bg-[#24344b] disabled:opacity-50"
        >
          {busy ? <Loader2 size={18} className="animate-spin"/> : <Search size={18}/>}
          {busy ? 'Đang tra cứu...' : 'Tra cứu bảo hành'}
        </button>
      </div>

      <p id="serial-help" className="mt-3 text-sm text-stone-500">
        Nhập đúng số serial trên đồng hồ hoặc thông tin mua hàng.
      </p>

      {error && <p role="alert" className="mt-2 text-sm text-red-700">{error}</p>}
    </form>
  );
}