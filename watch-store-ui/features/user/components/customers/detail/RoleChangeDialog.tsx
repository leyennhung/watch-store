'use client';
import { useState } from 'react';
import { ArrowLeftRight, Loader2, X } from 'lucide-react';
import { adminUserService } from '@/features/user/services/admin-user.service';
import type { AdminUser, UserRole } from '@/features/user/types/admin-user.type';

type Props = {
  user: AdminUser;
  onClose: () => void;
  onDone: (message: string, role: 'CUSTOMER' | 'STAFF') => void;
};

export default function RoleChangeDialog({ user, onClose, onDone }: Props) {
  const currentRole: 'CUSTOMER' | 'STAFF' = user.roles.includes('STAFF') ? 'STAFF' : 'CUSTOMER';
  const nextRole = currentRole === 'CUSTOMER' ? 'STAFF' : 'CUSTOMER';
  const [role, setRole] = useState<'CUSTOMER' | 'STAFF'>(nextRole);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const labels: Record<'CUSTOMER' | 'STAFF', string> = {
    CUSTOMER: 'Khách hàng',
    STAFF: 'Nhân viên',
  };

  async function handleSave() {
    if (saving || role === currentRole) return;
    setSaving(true);
    setError('');

    try {
        await adminUserService.updateRole(user.id, { role });
        onDone(`Đã cập nhập quyền của tài khoản sang vai trò ${labels[role].toLowerCase()}.`, role);
        } catch (err) {
        setError(err instanceof Error ? err.message : 'Không thể cập nhật vai trò.');
        } finally {
        setSaving(false);
        }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div role="dialog" aria-modal="true" aria-labelledby="role-title"
        className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">

        <div className="flex items-start justify-between">
          <div>
            <p className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-widest text-[#9a7b3c]">
              <ArrowLeftRight size={15} /> Quản lý tài khoản
            </p>
            <h2 id="role-title" className="mt-2 font-display text-2xl text-[#0f1f3d]">
              Cập nhật vai trò
            </h2>
          </div>
          <button type="button" onClick={onClose} disabled={saving}
            aria-label="Đóng" className="rounded p-1 text-stone-400 hover:bg-stone-100">
            <X size={18} />
          </button>
        </div>

        <div className="mt-5 rounded-lg bg-stone-50 p-4">
          <p className="text-xs font-semibold text-[#0f1f3d]">{user.fullName || 'Chưa cập nhật tên'}</p>
          <p className="mt-1 break-all text-[11px] text-stone-500">{user.email}</p>
          <p className="mt-3 text-[11px] text-stone-500">
            Vai trò hiện tại: <b className="text-[#0f1f3d]">{labels[currentRole]}</b>
          </p>
        </div>

        <fieldset className="mt-5">
          <legend className="text-xs font-semibold text-stone-700">Vai trò mới</legend>
          <div className="mt-3 grid grid-cols-2 gap-3">
            {(['CUSTOMER', 'STAFF'] as const).map(value => (
              <label key={value} className={`flex cursor-pointer items-center gap-2 rounded-lg border p-3 text-xs ${
                role === value ? 'border-[#9a7b3c] bg-[#fbf8f2] text-[#0f1f3d]' : 'border-stone-200 text-stone-600'
              }`}>
                <input type="radio" name="role" value={value} checked={role === value}
                  disabled={saving} onChange={() => setRole(value)}
                  className="accent-[#9a7b3c]" />
                {labels[value]}
              </label>
            ))}
          </div>
        </fieldset>

        <p className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-[11px] leading-relaxed text-amber-800">
          Thay đổi vai trò sẽ thu hồi các phiên đăng nhập hiện tại.
          {role === 'CUSTOMER' && ' Các quyền được cấp trực tiếp cho nhân viên cũng sẽ bị thu hồi.'}
          {role === 'STAFF' && ' Tài khoản nhân viên mới cần được cấp permission riêng.'}
        </p>

        {error && <p role="alert" className="mt-3 text-xs text-red-600">{error}</p>}

        <div className="mt-6 flex justify-end gap-2">
          <button type="button" onClick={onClose} disabled={saving}
            className="rounded-lg border border-stone-200 px-4 py-2.5 text-xs font-semibold text-stone-600">
            Hủy
          </button>
          <button type="button" onClick={handleSave} disabled={saving || role === currentRole}
            className="inline-flex items-center gap-2 rounded-lg bg-[#0f1f3d] px-4 py-2.5 text-xs font-semibold text-white disabled:opacity-50">
            {saving && <Loader2 size={14} className="animate-spin" />}
            Xác nhận thay đổi
          </button>
        </div>
      </div>
    </div>
  );
}
