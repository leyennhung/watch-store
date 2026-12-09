
import { ShieldCheck, KeyRound } from 'lucide-react';
import type { AdminStaffDetail, UserRole } from '@/features/user/types/admin-user.type';

type Props = { staff: AdminStaffDetail;  onManagePermissions: () => void; };

const ROLE_LABELS: Record<UserRole, string> = {
  ADMIN: 'Quản trị viên', STAFF: 'Nhân viên', CUSTOMER: 'Khách hàng',
};

export default function StaffPermissionsCard({ staff , onManagePermissions}: Props) {
  const permissions = staff.permissions;

  return (
    <section className="rounded-xl border border-stone-200 bg-white p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#9a7b3c]">Phân quyền nhân viên</p>
          <h2 className="mt-1 font-display text-xl text-[#0f1f3d]">Quyền Được Cấp</h2>
        </div>
        <ShieldCheck size={21} className="text-[#9a7b3c]" />
      </div>

      {/* VAI TRÒ */}
      <div className="mt-5">
        <p className="text-[11px] font-semibold text-stone-700">Vai trò hiện tại</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {staff.roles.length ? staff.roles.map(role => (
            <span key={role} className="rounded-md border border-blue-200 bg-blue-50 px-2.5 py-1.5 text-[10px] font-semibold text-blue-700">
              {ROLE_LABELS[role] ?? role}
            </span>
          )) : <span className="text-xs text-stone-400">Chưa có vai trò</span>}
        </div>
      </div>

      {/* DANH SÁCH QUYỀN */}
      <div className="mt-5 border-t border-stone-100 pt-4">
        <div className="flex items-center gap-2">
          <KeyRound size={15} className="text-[#9a7b3c]" />
          <p className="text-[11px] font-semibold text-stone-700">
            Quyền được gán trực tiếp ({permissions.length})
          </p>
        </div>

        {permissions.length === 0 ? (
          <div className="mt-3 rounded-lg border border-dashed border-stone-200 bg-stone-50 px-3 py-5 text-center">
            <p className="text-xs text-stone-500">Nhân viên chưa được cấp quyền trực tiếp.</p>
          </div>
        ) : (
          <div className="mt-3 grid max-h-72 grid-cols-2 content-start gap-2 overflow-y-auto pr-1">
            {permissions.map(permission => (
              <div key={permission.id} title={permission.description || permission.name}
                className="min-w-0 rounded-lg border border-stone-200 bg-[#fbf8f2] px-3 py-2.5">
                <p className="break-words text-[11px] font-semibold text-[#0f1f3d]">{permission.name}</p>
                {permission.description && (
                  <p className="mt-1 line-clamp-2 text-[10px] leading-relaxed text-stone-500">
                    {permission.description}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* QUẢN LÝ QUYỀN - CHƯA TRIỂN KHAI */}
      <button type="button" onClick={onManagePermissions}
            className="mt-5 w-full rounded-lg border border-[#9a7b3c] px-4 py-2.5 text-xs font-semibold text-[#9a7b3c] hover:bg-[#f6f2e9]">
             Quản lý quyền nhân viên
        </button>
    </section>
  );
}
