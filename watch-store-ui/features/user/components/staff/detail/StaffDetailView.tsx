'use client';
import AdminPageTitle from '@/components/admin/AdminPageTitle';
import StaffPermissionDialog from './StaffPermissionDialog';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Lock, LockOpen, ShieldCheck } from 'lucide-react';
import { adminUserService } from '@/features/user/services/admin-user.service';
import type { AdminStaffDetail, UserRole, UserStatus } from '@/features/user/types/admin-user.type';
import StaffProfileCard from './StaffProfileCard';
import StaffLoginHistory from './StaffLoginHistory';
import LockDialog from '../../customers/LockDialog';
import StaffPermissionsCard from './StaffPermissionsCard';

type Props = { staffId: string };

const ROLE_LABELS: Record<UserRole, string> = {
  ADMIN: 'Quản trị viên', STAFF: 'Nhân viên', CUSTOMER: 'Khách hàng',
};

const STATUS_INFO: Record<UserStatus, { label: string; cls: string }> = {
  ACTIVE: { label: 'Hoạt động', cls: 'bg-emerald-100 text-emerald-800' },
  INACTIVE: { label: 'Ngừng hoạt động', cls: 'bg-stone-100 text-stone-700' },
  LOCKED: { label: 'Đã khóa', cls: 'bg-red-100 text-red-700' },
  SUSPENDED: { label: 'Đình chỉ', cls: 'bg-orange-100 text-orange-800' },
  PENDING_VERIFICATION: { label: 'Chờ xác minh', cls: 'bg-amber-100 text-amber-800' },
};

const formatDate = (value: string) => new Date(value).toLocaleString('vi-VN');

const initials = (name: string | null) => {
  const words = name?.trim().split(/\s+/).filter(Boolean) ?? [];
  return words.slice(-2).map(word => word[0]).join('').toUpperCase() || '?';
};

export default function StaffDetailView({ staffId }: Props) {
  const [staff, setStaff] = useState<AdminStaffDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [statusTarget, setStatusTarget] = useState<AdminStaffDetail | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [permissionOpen, setPermissionOpen] = useState(false);

  const refresh = () => setRefreshKey(v => v + 1);

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      setError('');
      setStaff(null);

      try {
        const data = await adminUserService.getStaffById(staffId);
        if (active) setStaff(data);
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : 'Không thể tải thông tin nhân viên.');
      } finally {
        if (active) setLoading(false);
      }
    }

    void load();
    return () => { active = false; };
  }, [staffId, refreshKey]);

  if (loading) return <div className="py-20 text-center text-sm text-stone-500">Đang tải thông tin nhân viên...</div>;

  if (error) return (
    <div className="mx-auto max-w-7xl rounded-xl border border-red-200 bg-red-50 p-6">
      <p role="alert" className="text-sm text-red-700">{error}</p>
      <button onClick={refresh} className="mt-3 text-xs font-semibold underline">Thử lại</button>
    </div>
  );

  if (!staff) return (
    <div className="mx-auto max-w-7xl rounded-xl border border-stone-200 bg-white p-8">
      <p className="text-sm text-stone-600">Không tìm thấy nhân viên.</p>
      <Link href="/admin/staff" className="mt-3 inline-block text-xs text-[#9a7b3c]">← Quay lại danh sách</Link>
    </div>
  );

  const locked = staff.status === 'LOCKED';
  const canChangeStatus = staff.status === 'ACTIVE' || locked;
  const statusInfo = STATUS_INFO[staff.status];

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* BREADCRUMB */}
      <div>
        <p className="text-[11px] text-stone-500">
          ADMIN / <Link href="/admin/staff" className="hover:underline">QUẢN LÝ NHÂN VIÊN</Link>
          {' / '}<b className="text-[#9a7b3c]">CHI TIẾT NHÂN VIÊN</b>
        </p>
        <Link href="/admin/staff" className="mt-2 inline-block text-[11px] font-semibold text-stone-500 hover:text-[#9a7b3c]">
          ← Quay lại danh sách nhân viên
        </Link>
      </div>

      {/* THÔNG BÁO */}
      {notice && (
        <div role="status" className="flex items-center justify-between rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-800">
          <span>{notice}</span>
          <button onClick={() => setNotice('')} aria-label="Đóng thông báo">✕</button>
        </div>
      )}

      {locked && (
        <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
          <b>Tài khoản đang bị khóa.</b> Nhân viên không thể đăng nhập cho đến khi được mở khóa.
        </p>
      )}

      {/* THÔNG TIN ĐẦU TRANG */}
      <section className="rounded-xl border border-stone-200 bg-white p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-[#0f1f3d] font-display text-xl text-white">
              {initials(staff.fullName)}
            </span>

            <div className="min-w-0">
              <AdminPageTitle section="Hồ sơ nhân viên">{staff.fullName || 'Chưa cập nhật tên'}</AdminPageTitle>

              <div className="mt-2 flex flex-wrap items-center gap-2 text-[10px] font-semibold">
                {staff.roles.map(role => (
                  <span key={role} className="rounded bg-blue-100 px-2.5 py-1 text-blue-800">
                    {ROLE_LABELS[role] ?? role}
                  </span>
                ))}
                <span className={`rounded px-2.5 py-1 ${statusInfo.cls}`}>{statusInfo.label}</span>
              </div>

              <p className="mt-2 break-all text-[11px] text-stone-400">ID: {staff.id}</p>
              <p className="mt-2 text-[11px] text-stone-500">
                Nhân viên từ {formatDate(staff.createdAt)}
                {staff.lastLoginAt && ` · Đăng nhập gần nhất ${formatDate(staff.lastLoginAt)}`}
              </p>
            </div>
          </div>

          {/* THAO TÁC */}
          <div className="flex flex-wrap gap-2 text-[11px] font-semibold uppercase tracking-wider">
            <button type="button" onClick={() => setPermissionOpen(true)}
              className="inline-flex items-center gap-2 rounded bg-[#0f1f3d] px-4 py-2.5 text-white disabled:cursor-not-allowed disabled:opacity-50">
              <ShieldCheck size={15} /> Cấp quyền
            </button>

            <button type="button" disabled={!canChangeStatus} onClick={() => setStatusTarget(staff)}
              className={`inline-flex items-center gap-2 rounded border px-4 py-2.5 disabled:cursor-not-allowed disabled:opacity-40 ${
                locked ? 'border-emerald-200 text-emerald-700 hover:bg-emerald-50' : 'border-red-200 text-red-700 hover:bg-red-50'
              }`}>
              {locked ? <LockOpen size={15} /> : <Lock size={15} />}
              {locked ? 'Mở khóa tài khoản' : 'Khóa tài khoản'}
            </button>
          </div>
        </div>
      </section>
      {permissionOpen && (
        <StaffPermissionDialog
            staff={staff}
            onClose={() => setPermissionOpen(false)}
            onDone={message => {
            setPermissionOpen(false);
            setNotice(message);
            refresh();
            }}
        />
        )}

      {/* HỒ SƠ + QUYỀN */}
      <div className="grid items-start gap-6 lg:grid-cols-2">
        <StaffProfileCard staff={staff} />
        <StaffPermissionsCard staff={staff} onManagePermissions={() => setPermissionOpen(true)} />
      </div>

      {/* LỊCH SỬ PHIÊN ĐĂNG NHẬP */}
      <StaffLoginHistory sessions={staff.loginSessions} />

      {/* DIALOG KHÓA / MỞ KHÓA */}
      {statusTarget && (
        <LockDialog
          customer={statusTarget}
          accountType="staff"
          onClose={() => setStatusTarget(null)}
          onDone={message => {
            setStatusTarget(null);
            setNotice(message);
            refresh();
          }}
        />
      )}
    </div>
  );
}
