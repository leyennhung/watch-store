'use client';
/**
 * File : components/admin/customers/CustomerNotes.tsx
 * Dùng tại: /admin/customers/[id] (cột phải, khối "Ghi chú nội bộ")
 * Mô tả: Danh sách ghi chú chăm sóc khách (mới nhất trên cùng) và ô thêm ghi chú mới.
 *
 * Thành phần:
 *  - CustomerNotes({ customerId, notes, onNotice }) : gọi PATCH /api/admin/customers/[id] { action: 'note' } rồi router.refresh().
 *  - add(e) : kiểm tra không để trống, gửi ghi chú.
 */
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { fmtDateTime, type CustomerNote } from '@/lib/admin-customers';
import { custNote } from '@/lib/admin-customers-api';

export default function CustomerNotes({ customerId, notes, onNotice }: { customerId: string; notes: CustomerNote[]; onNotice: (m: string) => void }) {
  const router = useRouter();
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const list = [...notes].sort((a, b) => b.at.localeCompare(a.at));

  async function add(e: FormEvent) {
    e.preventDefault();
    if (!text.trim()) return setError('Vui lòng nhập nội dung ghi chú.');
    setBusy(true);
    const r = await custNote(customerId, text);
    setBusy(false);
    if (!r.ok) return setError(r.message);
    setText(''); setError('');
    onNotice('Đã thêm ghi chú.');
    router.refresh();
  }

  return (
    <section className="rounded-xl border border-stone-200 bg-white p-5">
      <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#9a7b3c]">Chăm sóc khách hàng</p>
      <h2 className="mt-1 font-display text-xl text-[#0f1f3d]">Ghi Chú Nội Bộ</h2>
      <form onSubmit={add} className="mt-3">
        <label htmlFor="note-text" className="sr-only">Nội dung ghi chú</label>
        <textarea id="note-text" rows={3} value={text} onChange={(e) => setText(e.target.value)} placeholder="Sở thích, lưu ý khi giao hàng, cuộc gọi đã trao đổi…" className="w-full rounded bg-[#f6f2e9] px-3 py-2.5 text-xs outline-none focus:ring-1 focus:ring-[#9a7b3c]" />
        {error && <p role="alert" className="mt-1 text-[11px] text-red-600">{error}</p>}
        <button disabled className="mt-2 w-full rounded bg-[#0f1f3d] py-2.5 text-[11px] font-semibold uppercase tracking-wider text-white disabled:opacity-60">{busy ? 'Đang lưu…' : 'Thêm ghi chú'}</button>
      </form>
      <ul className="mt-4 space-y-2">
        {list.map((n, i) => (
          <li key={`${n.at}-${i}`} className="rounded-lg bg-[#f6f2e9] p-3 text-xs">
            <p className="leading-relaxed text-stone-700">{n.text}</p>
            <p className="mt-1 text-[10px] text-stone-400">{n.by} · {fmtDateTime(n.at)}</p>
          </li>
        ))}
        {list.length === 0 && <li className="text-center text-[11px] text-stone-400">Chưa có ghi chú nào.</li>}
      </ul>
    </section>
  );
}