'use client';

import { useEffect, useState } from 'react';
import { Check, Loader2, Search, ShieldCheck, X } from 'lucide-react';
import { adminUserService } from '@/features/user/services/admin-user.service';
import type { AdminPermission, AdminStaffDetail } from '@/features/user/types/admin-user.type';

type Props = {
  staff: AdminStaffDetail;
  onClose: () => void;
  onDone: (message: string) => void;
};

export default function StaffPermissionDialog({ staff, onClose, onDone }: Props) {
  const [permissions, setPermissions] = useState<AdminPermission[]>([]);
  const [selected, setSelected] = useState<number[]>(staff.permissions.map(p => p.id));
  const [keyword, setKeyword] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    adminUserService.getPermissions()
      .then(data => { if (active) setPermissions(data); })
      .catch(err => {
        if (active) setError(err instanceof Error ? err.message : 'Không thể tải danh sách quyền.');
      })
      .finally(() => { if (active) setLoading(false); });

    return () => { active = false; };
  }, []);

  const filtered = permissions.filter(p =>
    `${p.name} ${p.description ?? ''}`.toLowerCase().includes(keyword.toLowerCase())
  );

  const originalIds = staff.permissions.map(p => p.id);
  const changed = selected.length !== originalIds.length || selected.some(id => !originalIds.includes(id));

  const toggle = (id: number) =>
    setSelected(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);

  const toggleAll = () => {
    const ids = filtered.map(p => p.id);
    const allSelected = ids.every(id => selected.includes(id));

    setSelected(prev => allSelected
      ? prev.filter(id => !ids.includes(id))
      : [...new Set([...prev, ...ids])]
    );
  };

  const handleSave = async () => {
    if (saving || loading || !changed) return;

    setSaving(true);
    setError('');

    try {
      await adminUserService.updateStaffPermissions(staff.id, { permissionIds: selected });
      onDone('Cập nhật quyền nhân viên thành công.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể cập nhật quyền nhân viên.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div role="dialog" aria-modal="true" aria-labelledby="permission-title"
        className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">

        {/* HEADER */}
        <div className="flex items-start justify-between border-b border-stone-100 px-6 py-5">
          <div>
            <div className="flex items-center gap-2 text-[#9a7b3c]">
              <ShieldCheck size={18} />
              <p className="text-[10px] font-semibold uppercase tracking-widest">Phân quyền nhân viên</p>
            </div>
            <h2 id="permission-title" className="mt-2 font-display text-2xl text-[#0f1f3d]">
              Quản lý quyền truy cập
            </h2>
            <p className="mt-1 text-xs text-stone-500">
              {staff.fullName || staff.email} · {staff.email}
            </p>
          </div>
          <button type="button" onClick={onClose} disabled={saving}
            aria-label="Đóng" className="rounded-lg p-2 text-stone-400 hover:bg-stone-100 disabled:opacity-50">
            <X size={18} />
          </button>
        </div>

        {/* SEARCH */}
        <div className="space-y-3 border-b border-stone-100 px-6 py-4">
          <div className="flex items-center gap-2 rounded-lg border border-stone-200 px-3 py-2.5">
            <Search size={15} className="text-stone-400" />
            <input value={keyword} onChange={e => setKeyword(e.target.value)}
              placeholder="Tìm theo tên hoặc mô tả quyền..."
              className="w-full bg-transparent text-xs outline-none placeholder:text-stone-400" />
          </div>
          <div className="flex items-center justify-between">
            <p className="text-[11px] text-stone-500">
              Đã chọn <b className="text-[#0f1f3d]">{selected.length}</b>/{permissions.length} quyền
            </p>
            <button type="button" onClick={toggleAll} disabled={loading || !filtered.length || saving}
              className="text-[11px] font-semibold text-[#9a7b3c] hover:underline disabled:opacity-50">
              {filtered.length > 0 && filtered.every(p => selected.includes(p.id)) ? 'Bỏ chọn tất cả' : 'Chọn tất cả'}
            </button>
          </div>
        </div>

        {/* PERMISSIONS */}
        <div className="min-h-0 flex-1 overflow-y-auto px-6 py-4">
          {loading ? (
            <div className="flex items-center justify-center gap-2 py-12 text-xs text-stone-500">
              <Loader2 size={16} className="animate-spin" /> Đang tải danh sách quyền...
            </div>
          ) : error && !permissions.length ? (
            <p role="alert" className="py-10 text-center text-xs text-red-600">{error}</p>
          ) : filtered.length === 0 ? (
            <p className="py-10 text-center text-xs text-stone-400">Không tìm thấy quyền phù hợp.</p>
          ) : (
            <div className="grid gap-2 sm:grid-cols-2">
              {filtered.map(permission => {
                const checked = selected.includes(permission.id);

                return (
                  <label key={permission.id}
                    className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3 transition ${
                      checked ? 'border-[#9a7b3c] bg-[#fbf8f2]' : 'border-stone-200 hover:bg-stone-50'
                    }`}>
                    <input type="checkbox" checked={checked} disabled={saving}
                      onChange={() => toggle(permission.id)}
                      className="mt-0.5 h-4 w-4 accent-[#9a7b3c]" />
                    <span className="min-w-0 flex-1">
                      <span className="block break-words text-[11px] font-semibold text-[#0f1f3d]">
                        {permission.name}
                      </span>
                      {permission.description && (
                        <span className="mt-1 block text-[10px] leading-relaxed text-stone-500">
                          {permission.description}
                        </span>
                      )}
                    </span>
                    {checked && <Check size={14} className="shrink-0 text-[#9a7b3c]" />}
                  </label>
                );
              })}
            </div>
          )}
        </div>

        {/* FOOTER */}
        <div className="border-t border-stone-100 px-6 py-4">
          {error && permissions.length > 0 && (
            <p role="alert" className="mb-3 text-xs text-red-600">{error}</p>
          )}
          <div className="flex items-center justify-between gap-3">
            <p className="text-[10px] text-stone-400">Thay đổi quyền sẽ yêu cầu nhân viên đăng nhập lại.</p>
            <div className="flex shrink-0 gap-2">
              <button type="button" onClick={onClose} disabled={saving}
                className="rounded-lg border border-stone-200 px-4 py-2.5 text-xs font-semibold text-stone-600 hover:bg-stone-50">
                Hủy
              </button>
              <button type="button" onClick={handleSave}
                disabled={loading || saving || !changed || !!(error && !permissions.length)}
                className="inline-flex items-center gap-2 rounded-lg bg-[#0f1f3d] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#1b3158] disabled:cursor-not-allowed disabled:opacity-50">
                {saving && <Loader2 size={14} className="animate-spin" />}
                Lưu thay đổi
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
