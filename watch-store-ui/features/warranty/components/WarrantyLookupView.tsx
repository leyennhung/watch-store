'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { ShieldCheck, AlertCircle, Loader2 } from 'lucide-react';

import { useWarrantyLookup } from '../hooks/useWarrantyLookup';
import WarrantyLookupForm from './WarrantyLookupForm';
import WarrantyLookupResult from './WarrantyLookupResult';
import WarrantySupportInfo from './WarrantySupportInfo';

type Props = {
  initialSerial?: string;
};

export default function WarrantyLookupView({ initialSerial = '' }: Props) {
  const [input, setInput] = useState(initialSerial);
  const [error, setError] = useState('');
  const [request, setRequest] = useState({ serial: '', attempt: 0 });

  const query = useWarrantyLookup(request.serial, request.attempt);
  const matches = !!request.serial && input.trim() === request.serial;

  // Chỉ gọi API khi khách hàng chủ động tra cứu.
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const serial = input.trim();

    if (!serial || serial.length > 100 || /[\x00-\x1f\x7f-\x9f]/.test(serial)) {
      setError('Số serial không hợp lệ.');
      return;
    }

    if (query.isFetching) return;

    setError('');
    setRequest(old => ({ serial, attempt: old.attempt + 1 }));
  }

  // Xóa kết quả cũ khi khách hàng thay đổi serial.
  function handleChange(value: string) {
    setInput(value);
    setError('');
    setRequest(old => ({ ...old, serial: '' }));
  }

  // Thực hiện lại request tra cứu hiện tại.
  function handleRetry() {
    if (!matches || query.isFetching) return;

    setRequest(old => ({ ...old, attempt: old.attempt + 1 }));
  }

  return (
    <main className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:py-12">

      {/* Đường dẫn điều hướng */}
      <nav aria-label="Đường dẫn" className="flex gap-2 text-sm text-stone-500">
        <Link href="/" className="hover:text-[#9a7b3c]">Trang chủ</Link>
        <span>/</span>
        <span className="text-[#101d32]">Tra cứu bảo hành</span>
      </nav>

      {/* Tiêu đề trang */}
      <header className="rounded-xl bg-[#101d32] px-5 py-10 text-center text-white sm:py-14">
        <ShieldCheck size={40} className="mx-auto text-[#c6a46a]" />
        <p className="mt-4 text-xs tracking-[.3em] text-[#c6a46a]">WINNIEE</p>
        <h1 className="mt-3 text-3xl font-semibold sm:text-4xl">Tra cứu bảo hành</h1>
        <p className="mt-3 text-sm text-stone-300">
          Kiểm tra thông tin và thời hạn bảo hành đồng hồ bằng số serial.
        </p>
      </header>

      {/* Form tra cứu bảo hành */}
      <WarrantyLookupForm value={input} busy={query.isFetching} error={error}
        onChange={handleChange} onSubmit={submit} />

      {/* Đang tải thông tin bảo hành */}
      {matches && query.isFetching && (
        <div role="status"
          className="flex items-center justify-center gap-3 rounded-xl border p-8 text-sm text-stone-600">
          <Loader2 className="animate-spin" size={20} />
          Đang kiểm tra thông tin bảo hành...
        </div>
      )}

      {/* Hiển thị lỗi tra cứu */}
      {matches && query.isError && (
        <div role="alert"
          className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-800">
          <AlertCircle size={20} className="shrink-0" />

          <div>
            <p>
              {query.error instanceof Error
                ? query.error.message
                : 'Không thể tra cứu bảo hành.'}
            </p>

            <button type="button" onClick={handleRetry} disabled={query.isFetching}
              className="mt-2 font-semibold underline disabled:opacity-50">
              Thử lại
            </button>
          </div>
        </div>
      )}

      {/* Không hiển thị kết quả của serial đã bị thay đổi */}
      {matches && !query.isFetching && !query.isError && query.data && (
        <WarrantyLookupResult data={query.data} />
      )}

      {/* Hướng dẫn bảo hành trực tiếp tại cửa hàng */}
      <WarrantySupportInfo />
    </main>
  );
}