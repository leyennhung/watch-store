'use client';

import { useState } from 'react';
import { X } from 'lucide-react';

import { useAssignableStaff } from '@/features/chat/hooks/useSupportConversation';

interface Props {
  userId: string;
  title: string;
  confirmLabel: string;
  reasonRequired: boolean;
  excludeIds: string[];
  onCancel: () => void;
  onConfirm: (staffId: string, reason: string) => void;
}

/** Chọn nhân viên nhận chuyển giao/phân công (danh sách do backend lọc theo quyền và trạng thái tài khoản). */
export default function StaffPickerDialog({ userId, title, confirmLabel, reasonRequired, excludeIds, onCancel, onConfirm }: Props) {
  const staffQuery = useAssignableStaff(userId, true);
  const [staffId, setStaffId] = useState('');
  const [reason, setReason] = useState('');
  const options = (staffQuery.data ?? []).filter((s) => s.id && !excludeIds.includes(s.id));
  const valid = staffId !== '' && (!reasonRequired || reason.trim().length > 0) && reason.length <= 255;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-4" role="dialog" aria-modal="true" aria-label={title}>
      <div className="w-full max-w-md rounded-xl bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-stone-200 px-4 py-3">
          <h2 className="text-sm font-semibold text-[#0f1f3d]">{title}</h2>
          <button type="button" onClick={onCancel} aria-label="Đóng" className="rounded p-1 hover:bg-stone-100"><X size={16} /></button>
        </div>
        <div className="space-y-3 px-4 py-4">
          <label className="block text-[11px] font-semibold text-stone-600">
            Nhân viên
            <select
              value={staffId}
              onChange={(event) => setStaffId(event.target.value)}
              className="mt-1 h-9 w-full rounded-md border border-stone-300 px-2 text-[12px] outline-none focus:border-[#9a7b3c]"
            >
              <option value="">{staffQuery.isLoading ? 'Đang tải…' : '— Chọn nhân viên —'}</option>
              {options.map((s) => <option key={s.id} value={s.id}>{s.displayName}</option>)}
            </select>
          </label>
          {staffQuery.isError && <p className="text-[11px] text-red-600">Không tải được danh sách nhân viên.</p>}
          <label className="block text-[11px] font-semibold text-stone-600">
            Lý do {reasonRequired ? '(bắt buộc, chỉ hiển thị nội bộ)' : '(không bắt buộc)'}
            <textarea
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              maxLength={255}
              rows={3}
              className="mt-1 w-full resize-none rounded-md border border-stone-300 px-2 py-1.5 text-[12px] outline-none focus:border-[#9a7b3c]"
            />
          </label>
        </div>
        <div className="flex justify-end gap-2 border-t border-stone-200 px-4 py-3">
          <button type="button" onClick={onCancel} className="rounded-md px-3 py-1.5 text-[12px] text-stone-600 hover:bg-stone-100">Hủy</button>
          <button
            type="button"
            disabled={!valid}
            onClick={() => onConfirm(staffId, reason.trim())}
            className="rounded-md bg-[#0f1f3d] px-3 py-1.5 text-[12px] font-semibold text-white hover:bg-[#1b3052] disabled:opacity-40"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
