'use client';

import { useState } from 'react';

/** Xác nhận đóng hội thoại (lý do không bắt buộc, chỉ lưu nội bộ). */
export default function CloseConversationDialog({ onCancel, onConfirm }: { onCancel: () => void; onConfirm: (reason: string) => void }) {
  const [reason, setReason] = useState('');
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-4" role="alertdialog" aria-modal="true" aria-label="Đóng hội thoại">
      <div className="w-full max-w-sm rounded-xl bg-white p-4 shadow-xl">
        <h2 className="text-sm font-semibold text-[#0f1f3d]">Đóng cuộc hội thoại?</h2>
        <p className="mt-1 text-[12px] text-stone-500">Khách hàng sẽ không thể nhắn tiếp trong cuộc hội thoại này. Tin nhắn và tệp đính kèm vẫn được lưu.</p>
        <textarea
          value={reason}
          onChange={(event) => setReason(event.target.value)}
          maxLength={255}
          rows={2}
          placeholder="Lý do (không bắt buộc)"
          className="mt-3 w-full resize-none rounded-md border border-stone-300 px-2 py-1.5 text-[12px] outline-none focus:border-[#9a7b3c]"
        />
        <div className="mt-3 flex justify-end gap-2">
          <button type="button" onClick={onCancel} className="rounded-md px-3 py-1.5 text-[12px] text-stone-600 hover:bg-stone-100">Hủy</button>
          <button type="button" onClick={() => onConfirm(reason.trim())} className="rounded-md bg-red-700 px-3 py-1.5 text-[12px] font-semibold text-white hover:bg-red-800">
            Đóng hội thoại
          </button>
        </div>
      </div>
    </div>
  );
}
