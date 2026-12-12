'use client';
import AdminPageTitle from '@/components/admin/AdminPageTitle';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { useAuthUser } from '@/features/auth/hooks/useAuthUser';
import { ArrowLeftRight, Lock, LockOpen } from 'lucide-react';
import { adminUserService } from '@/features/user/services/admin-user.service';
import type { AdminCustomerDetail, UserRole, UserStatus } from '@/features/user/types/admin-user.type';
import StatCard from '@/components/admin/StatCard';
import RoleChangeDialog from './RoleChangeDialog';
import CustomerProfileCard from './CustomerProfileCard';
import CustomerOrders from './CustomerOrders';
import CustomerNotes from './CustomerNotes';
import StaffLoginHistory from '../../staff/detail/StaffLoginHistory';
import LockDialog from '../LockDialog';

type Props = { customerId: string };

const ROLE_LABELS: Record<UserRole, string> = {
  ADMIN: 'Quản trị viên',
  STAFF: 'Nhân viên',
  CUSTOMER: 'Khách hàng',
};

const STATUS_INFO: Record<UserStatus, { label: string; cls: string }> = {
  ACTIVE: { label: 'Hoạt động', cls: 'bg-emerald-100 text-emerald-800' },
  INACTIVE: { label: 'Ngừng hoạt động', cls: 'bg-stone-100 text-stone-700' },
  LOCKED: { label: 'Đã khóa', cls: 'bg-red-100 text-red-700' },
  SUSPENDED: { label: 'Đình chỉ', cls: 'bg-orange-100 text-orange-800' },
  PENDING_VERIFICATION: { label: 'Chờ xác minh', cls: 'bg-amber-100 text-amber-800' },
};

const formatDate = (value: string) => new Date(value).toLocaleString('vi-VN');
const latestOrderFormatter = new Intl.DateTimeFormat('vi-VN', {
  dateStyle: 'short',
  timeStyle: 'short',
});
const formatVND = (value: number) => new Intl.NumberFormat('vi-VN', {
  style: 'currency',
  currency: 'VND',
  maximumFractionDigits: 0,
}).format(value);

const initials = (name: string | null) =>
  name?.trim().split(/\s+/).filter(Boolean).slice(-2)
    .map(word => word[0]).join('').toUpperCase() || '?';

export default function CustomerDetailView({ customerId }: Props) {
  const router = useRouter();
  const { userId, isAdmin } = useAuthUser();
  const [customer, setCustomer] = useState<AdminCustomerDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [roleOpen, setRoleOpen] = useState(false);
  const [statusTarget, setStatusTarget] = useState<AdminCustomerDetail | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [orderPage, setOrderPage] = useState(0);
  const history = useQuery({
    queryKey: ['admin-customer-orders', userId, customerId, orderPage],
    queryFn: ({ signal }) => adminUserService.getCustomerOrders(customerId, orderPage, signal),
    enabled: isAdmin && !!userId && customer?.id === customerId,
  });
  const stats = history.data?.summary;

  const refresh = () => setRefreshKey(v => v + 1);

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      setError('');
      setCustomer(null);

      try {
        const data = await adminUserService.getCustomerById(customerId);
        if (active) setCustomer(data);
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : 'Không thể tải thông tin khách hàng.');
      } finally {
        if (active) setLoading(false);
      }
    }

    void load();
    return () => { active = false; };
  }, [customerId, refreshKey]);

  if (loading) {
    return <div className="py-20 text-center text-sm text-stone-500">Đang tải thông tin khách hàng...</div>;
  }

  if (error) {
    return (
      <div className="mx-auto max-w-7xl rounded-xl border border-red-200 bg-red-50 p-6">
        <p role="alert" className="text-sm text-red-700">{error}</p>
        <button type="button" onClick={refresh} className="mt-3 text-xs font-semibold underline">Thử lại</button>
      </div>
    );
  }

  if (!customer) {
    return (
      <div className="mx-auto max-w-7xl rounded-xl border border-stone-200 bg-white p-8">
        <p className="text-sm text-stone-600">Không tìm thấy khách hàng.</p>
        <Link href="/admin/customers" className="mt-3 inline-block text-xs text-[#9a7b3c]">
          ← Quay lại danh sách
        </Link>
      </div>
    );
  }

  const locked = customer.status === 'LOCKED';
  const canChangeStatus = customer.status === 'ACTIVE' || locked;
  const statusInfo = STATUS_INFO[customer.status];

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* BREADCRUMB */}
      <div>
        <p className="text-[11px] text-stone-500">
          ADMIN / <Link href="/admin/customers" className="hover:underline">QUẢN LÝ KHÁCH HÀNG</Link>
          {' / '}<b className="text-[#9a7b3c]">CHI TIẾT KHÁCH HÀNG</b>
        </p>
        <Link href="/admin/customers" className="mt-2 inline-block text-[11px] font-semibold text-stone-500 hover:text-[#9a7b3c]">
          ← Quay lại danh sách khách hàng
        </Link>
      </div>

      {/* THÔNG BÁO */}
      {notice && (
        <div role="status" className="flex items-center justify-between rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-800">
          <span>{notice}</span>
          <button type="button" onClick={() => setNotice('')} aria-label="Đóng thông báo">✕</button>
        </div>
      )}

      {locked && (
        <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
          <b>Tài khoản đang bị khóa.</b> Khách hàng không thể đăng nhập cho đến khi được mở khóa.
        </p>
      )}

      {/* HEADER */}
      <section className="rounded-xl border border-stone-200 bg-white p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-[#0f1f3d] font-display text-xl text-white">
              {initials(customer.fullName)}
            </span>

            <div className="min-w-0">
              <AdminPageTitle section="Hồ sơ khách hàng">
                {customer.fullName || 'Chưa cập nhật tên'}
              </AdminPageTitle>

              <div className="mt-2 flex flex-wrap items-center gap-2 text-[10px] font-semibold">
                {customer.roles.map(role => (
                  <span key={role} className="rounded bg-blue-100 px-2.5 py-1 text-blue-800">
                    {ROLE_LABELS[role] ?? role}
                  </span>
                ))}
                <span className={`rounded px-2.5 py-1 ${statusInfo.cls}`}>{statusInfo.label}</span>
              </div>

              <p className="mt-2 break-all text-[11px] text-stone-400">ID: {customer.id}</p>
              <p className="mt-2 text-[11px] text-stone-500">
                Khách hàng từ {formatDate(customer.createdAt)}
                {customer.lastLoginAt && ` · Đăng nhập gần nhất ${formatDate(customer.lastLoginAt)}`}
              </p>
            </div>
          </div>

          {/* THAO TÁC */}
          <div className="flex flex-wrap gap-2 text-[11px] font-semibold uppercase tracking-wider">
            <button type="button" onClick={() => setRoleOpen(true)}
              className="inline-flex items-center gap-2 rounded bg-[#0f1f3d] px-4 py-2.5 text-white hover:bg-[#1b3158]">
              <ArrowLeftRight size={15} /> Cập nhật vai trò
            </button>

            <button type="button" disabled={!canChangeStatus} onClick={() => setStatusTarget(customer)}
              className={`inline-flex items-center gap-2 rounded border px-4 py-2.5 disabled:cursor-not-allowed disabled:opacity-40 ${
                locked ? 'border-emerald-200 text-emerald-700 hover:bg-emerald-50' : 'border-red-200 text-red-700 hover:bg-red-50'
              }`}>
              {locked ? <LockOpen size={15} /> : <Lock size={15} />}
              {locked ? 'Mở khóa tài khoản' : 'Khóa tài khoản'}
            </button>
          </div>
        </div>
      </section>

      {/* THỐNG KÊ MUA HÀNG */}
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
            label="Số đơn hàng"
            value={stats?.totalOrders ?? '—'}
            foot={stats ? stats.completedOrders + ' đơn từng hoàn thành' : 'Số đơn từng hoàn thành'}
        />
        <StatCard
            label="Tổng chi tiêu"
            value={stats ? formatVND(stats.netSpent) : '—'}
            foot="Tiền thu sau hoàn của đơn đã hoàn thành"
        />
        <StatCard
            label="Giá trị đơn trung bình"
            value={stats ? formatVND(stats.averageOrderValue) : '—'}
            foot="Trung bình trên mỗi đơn đã hoàn thành"
        />
        <StatCard
            label="Đơn hàng gần nhất"
            value={stats?.latestOrderAt ? latestOrderFormatter.format(new Date(stats.latestOrderAt)) : '—'}
            valueSize="text-lg"
            foot="Thời gian đặt hàng gần nhất"
        />
        </div>

      {/* HỒ SƠ + GHI CHÚ */}
      <div className="grid items-start gap-6 lg:grid-cols-2">
        <CustomerProfileCard customer={customer} />
        <CustomerNotes />
      </div>

      {/* LỊCH SỬ MUA HÀNG */}
      <CustomerOrders orders={history.data?.orders} loading={history.isPending}
        error={history.error?.message ?? null} onRetry={() => void history.refetch()} onPageChange={setOrderPage} />

      {/* 10 PHIÊN ĐĂNG NHẬP GẦN NHẤT */}
      <StaffLoginHistory sessions={customer.loginSessions ?? []} />

      {/* DIALOG CẬP NHẬT VAI TRÒ */}
      {roleOpen && (
        <RoleChangeDialog
          user={customer}
          onClose={() => setRoleOpen(false)}
          onDone={(message, newRole) => {
            setRoleOpen(false);
            if (newRole === 'STAFF') {
                router.push(`/admin/staff/${customer.id}`);
                return;
                }
            setNotice(message);
            refresh();
          }}
        />
      )}

      {/* DIALOG KHÓA / MỞ KHÓA */}
      {statusTarget && (
        <LockDialog
          customer={statusTarget}
          accountType="customer"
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
