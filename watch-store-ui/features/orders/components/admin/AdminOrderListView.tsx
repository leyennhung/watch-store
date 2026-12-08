'use client';
import { useEffect, useState } from 'react';
import {
  RefreshCw, Download, Search, FilterX, ChevronLeft, ChevronRight,
  ClipboardList, Clock3, Truck, CircleCheck, Wallet, AlertCircle,
  LoaderCircle, type LucideIcon,} from 'lucide-react';
import { useAdminOrders } from '../../hooks/useAdminOrders';
import type { OrderReturnRequestStatus, OrderStatus } from '../../types/order.type';
import { orderReturnRequestLabels } from '../../utils/order-return-status';
import type { AdminOrderFilterParams, AdminOrderListResponse, AdminOrderSort } from '../../types/order-admin.type';
import type { PaymentMethod, PaymentStatus } from '@/features/payment/types/payment.type';
import { formatOrderDate, formatOrderPrice } from '../../utils/order-format';
import AdminOrdersTable, {ADMIN_ORDER_STATUS,ADMIN_PAYMENT_STATUS, ADMIN_PAYMENT_METHOD} from './AdminOrdersTable';
import { useAdminOrderStats } from '../../hooks/useAdminOrderStats';

const PAGE_SIZE = 10;
type TabId = 'ALL' | OrderStatus | 'CLOSED';
const TABS: { id: TabId; label: string }[] = [
  { id: 'ALL', label: 'Tất cả' },
  { id: 'PENDING_PAYMENT', label: 'Chờ thanh toán' },
  { id: 'PENDING_CONFIRMATION', label: 'Chờ xác nhận' },
  { id: 'CONFIRMED', label: 'Đã xác nhận' },
  { id: 'SHIPPING', label: 'Vận chuyển' },
  { id: 'DELIVERED', label: 'Đã giao' },
  { id: 'COMPLETED', label: 'Hoàn thành' },
  { id: 'CLOSED', label: 'Hủy / Hoàn đơn' },
];
const CLOSED_STATUSES: OrderStatus[] = ['CANCELLED', 'EXPIRED', 'RETURNING', 'RETURNED'];
const BUTTON = 'inline-flex h-9 items-center justify-center gap-1.5 rounded-md border border-stone-300 bg-white px-3 text-[11px] font-semibold text-[#0f1f3d] transition-colors hover:bg-stone-50 disabled:cursor-not-allowed disabled:opacity-50';
const INPUT = 'h-9 min-w-0 rounded-md border border-stone-300 bg-white px-2.5 text-[11px] text-stone-700 outline-none focus:border-[#9a7b3c] focus:ring-1 focus:ring-[#9a7b3c]';

type Props = { userId: string };

type StatCardProps = {
  label: string;
  value: string;
  foot: string;
  icon: LucideIcon;
  tone?: string;
};

function StatCard({ label, value, foot, icon: Icon, tone = 'text-[#0f1f3d]' }: StatCardProps) {
  return (
    <div className="min-w-0 rounded-xl border border-stone-200 bg-white p-4">
      <div className="flex items-center justify-between gap-2">
        <p className="text-[10px] font-semibold uppercase tracking-wider text-stone-500">{label}</p>
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#f6f2e9] text-[#9a7b3c]">
          <Icon size={18} strokeWidth={1.7} />
        </span>
      </div>
      <p className={`mt-2 break-words font-display text-2xl ${tone}`}>{value}</p>
      <p className="mt-3 border-t border-stone-100 pt-2 text-[11px] text-stone-500">{foot}</p>
    </div>
  );
}

// Chuyển tab giao diện thành trạng thái thực tế của Backend.
function resolveStatus(tab: TabId): AdminOrderFilterParams['status'] {
  if (tab === 'ALL') return undefined;
  if (tab === 'CLOSED') return CLOSED_STATUSES;
  return tab;
}

// Bảo vệ dữ liệu CSV khỏi công thức thực thi trong Excel.
function csvCell(value: string | number): string {
  let text = String(value);
  if (/^\s*[=+\-@]/.test(text) || /^[\t\r\n]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
}

// Xuất dữ liệu đơn hàng của trang hiện tại.
function exportOrdersCsv(rows: AdminOrderListResponse[]) {
  if (!rows.length) return;

  const data = [
    ['Mã đơn', 'Thời gian đặt', 'Khách hàng', 'Email', 'Người nhận', 'Số điện thoại', 'Số lượng sản phẩm', 'Tạm tính', 'Giảm giá', 'Phí vận chuyển', 'Tổng giá trị', 'Phương thức thanh toán', 'Trạng thái thanh toán', 'Trạng thái đơn'],
    ...rows.map(order => [
      order.orderCode,
      formatOrderDate(order.createdAt),
      order.customer.fullName,
      order.customer.email,
      order.recipientName,
      `'${order.recipientPhone}`,
      order.totalQuantity,
      order.subtotal,
      order.discountAmount,
      order.shippingFee,
      order.totalAmount,
      ADMIN_PAYMENT_METHOD[order.paymentMethod],
      ADMIN_PAYMENT_STATUS[order.paymentStatus].label,
      ADMIN_ORDER_STATUS[order.status].label,
    ]),
  ];

  const csv = '\uFEFF' + data.map(row => row.map(csvCell).join(',')).join('\r\n');
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
  const link = document.createElement('a');

  link.href = url;
  link.download = `don-hang-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function AdminOrderListView({ userId }: Props) {
  const [tab, setTab] = useState<TabId>('ALL');
  const [q, setQ] = useState('');
  const [search, setSearch] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod | ''>('');
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus | ''>('');
  const [returnRequestStatus, setReturnRequestStatus] = useState<OrderReturnRequestStatus | ''>('');
  const [sort, setSort] = useState<AdminOrderSort>('newest');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [page, setPage] = useState(0);

  // Debounce tìm kiếm để hạn chế gọi API liên tục khi nhập.
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(q.trim());
      setPage(0);
    }, 400);
    return () => clearTimeout(timer);
  }, [q]);

  // Backend xử lý toàn bộ bộ lọc và phân trang.
  const params: AdminOrderFilterParams = {
    page,
    size: PAGE_SIZE,
    q: search || undefined,
    status: resolveStatus(tab),
    paymentMethod: paymentMethod || undefined,
    paymentStatus: paymentStatus || undefined,
    returnRequestStatus: returnRequestStatus || undefined,
    fromDate: fromDate || undefined,
    toDate: toDate || undefined,
    sort,
  };

  const { data, isLoading, isError, error, isFetching, refetch } = useAdminOrders(userId, params);
  // Thống kê toàn hệ thống, độc lập với bộ lọc danh sách.
    const {
    data: stats,
    isLoading: isStatsLoading,
    isError: isStatsError,
    isFetching: isStatsFetching,
    refetch: refetchStats,
    } = useAdminOrderStats(userId);

  const rows = data?.data ?? [];
  const total = data?.totalElements ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const currentPage = data?.page ?? page;

  const invalidDate = Boolean(fromDate && toDate && fromDate > toDate);
  const hasFilters = tab !== 'ALL' || !!q || !!paymentMethod || !!paymentStatus ||
    !!returnRequestStatus || !!fromDate || !!toDate || sort !== 'newest';
  // Giới hạn số nút phân trang để không làm vỡ giao diện.
  const startPage = Math.max(0, Math.min(page - 2, totalPages - 5));
  const pageNumbers = Array.from({ length: Math.min(5, totalPages) }, (_, i) => startPage + i);

  function resetFilters() {
    setTab('ALL');
    setReturnRequestStatus('');
    setQ('');
    setSearch('');
    setPaymentMethod('');
    setPaymentStatus('');
    setFromDate('');
    setToDate('');
    setSort('newest');
    setPage(0);
  }
  // Đồng bộ danh sách và thống kê đơn hàng.
    async function refreshOrders() {
    await Promise.all([refetch(), refetchStats()]);
    }

  function formatCompactPrice(value: number): string {
  const format = (n: number) => n.toLocaleString('vi-VN', { maximumFractionDigits: 1 });
  if (value >= 1e9) return `${format(value / 1e9)} Tỷ`;
  if (value >= 1e6) return `${format(value / 1e6)} Tr`;
  if (value >= 1e3) return `${format(value / 1e3)} Nghìn`;

  return formatOrderPrice(value);
}



  return (
    <div className="mx-auto w-full max-w-[1600px] space-y-4">
      {/* Tiêu đề và thao tác quản lý */}
      <header>
        <p className="text-[11px] text-stone-500">
          ADMIN / TỔNG QUAN / <b className="text-[#9a7b3c]">QUẢN LÝ ĐƠN HÀNG</b>
        </p>
        <p className="mt-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#9a7b3c]">
          ● Xử lý &amp; điều phối đơn hàng
        </p>

        <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl text-[#0f1f3d] md:text-4xl">Quản Lý Đơn Hàng</h1>
            <p className="mt-1 text-xs text-stone-500">
              Theo dõi đơn hàng, kiểm tra thông tin thanh toán và quản lý tiến trình giao hàng của khách hàng.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
                type="button"
                onClick={() => void refreshOrders()}
                disabled={isFetching || isStatsFetching || invalidDate}
                className={BUTTON}
                >
                <RefreshCw size={14} className={isFetching || isStatsFetching ? 'animate-spin' : ''} />
                {isFetching || isStatsFetching ? 'Đang đồng bộ...' : 'Đồng bộ dữ liệu'}
            </button>
            <button onClick={() => exportOrdersCsv(rows)} disabled={!rows.length || isFetching || isError || invalidDate} className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[#0f1f3d] px-3 text-[11px] font-semibold text-white hover:bg-[#1b3052] disabled:opacity-50">
              <Download size={15} /> Xuất CSV trang này
            </button>
          </div>
        </div>
      </header>
     {/* Thống kê tổng quan đơn hàng */}
        <section className="space-y-1.5">
        {isStatsError ? (
            <div role="alert" className="flex items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
            <span>Không thể tải thống kê đơn hàng.</span>
            <button
                type="button"
                onClick={() => void refetchStats()}
                disabled={isStatsFetching}
                className="shrink-0 font-semibold hover:underline disabled:opacity-50"
            >
                {isStatsFetching ? 'Đang tải...' : 'Thử lại'}
            </button>
            </div>
        ) : isStatsLoading || !stats ? (
            <div className="grid grid-cols-2 gap-2 md:grid-cols-3 xl:grid-cols-6">
            {Array.from({ length: 6 }, (_, i) => (
                <div key={i} className="flex h-[64px] animate-pulse items-center gap-3 rounded-lg border border-stone-200 bg-white px-3">
                <div className="h-9 w-9 shrink-0 rounded-md bg-stone-100" />
                <div className="flex-1 space-y-2">
                    <div className="h-2 w-16 rounded bg-stone-100" />
                    <div className="h-4 w-10 rounded bg-stone-200" />
                </div>
                </div>
            ))}
            </div>
        ) : (
            <div className="grid grid-cols-2 gap-2 md:grid-cols-3 xl:grid-cols-6">
            <StatCard label="Tổng đơn hàng" value={stats.totalOrders.toLocaleString('vi-VN')} icon={ClipboardList} foot="Tổng số đơn theo bộ lọc" />
            <StatCard label="Chờ xác nhận" value={stats.pendingConfirmationOrders.toLocaleString('vi-VN')} icon={Clock3} tone="text-amber-700" foot="" />
            <StatCard label="Vận chuyển" value={stats.shippingOrders.toLocaleString('vi-VN')} icon={Truck} tone="text-blue-700" foot=""/>
            <StatCard label="Đã giao / Hoàn tất" value={stats.deliveredOrders.toLocaleString('vi-VN')} icon={CircleCheck} tone="text-emerald-700" foot="" />
            <StatCard label="Đã thanh toán" value={stats.paidOrders.toLocaleString('vi-VN')} icon={Wallet} tone="text-emerald-700" foot=""/>
            <StatCard label="Giá trị đơn hợp lệ" value={formatCompactPrice(stats.totalOrderAmount)} icon={Wallet} tone="text-[#9a7b3c]" foot={formatOrderPrice(stats.totalOrderAmount)} />
            </div>
        )}

        <p className="text-right text-[10px] text-stone-400">
            {isStatsFetching && stats ? 'Đang cập nhật thống kê...' : 'Thống kê toàn bộ đơn hàng'}
        </p>
        </section>

      <section className="overflow-hidden rounded-xl border border-stone-200 bg-white">
        {/* Tab trạng thái */}
        <div className="overflow-x-auto border-b border-stone-200 px-3 py-2">
        <div role="tablist" aria-label="Trạng thái đơn hàng" className="flex min-w-max items-center gap-1">
            {TABS.map(item => (
            <button
                key={item.id}
                role="tab"
                aria-selected={tab === item.id}
                onClick={() => { setTab(item.id); setPage(0); }}
                className={`whitespace-nowrap rounded-md px-3 py-2 text-[11px] transition-colors ${
                tab === item.id
                    ? 'bg-[#0f1f3d] font-semibold text-white'
                    : 'text-stone-600 hover:bg-[#f6f2e9]'
                }`}
            >
                {item.label}
            </button>
            ))}
        </div>
        </div>

        {/* Tìm kiếm và bộ lọc */}
        <div className="border-b border-stone-200 px-3 py-2.5">
        <div className="overflow-x-auto">
            <div className="flex min-w-[900px] items-center gap-2">

            {/* Tìm kiếm */}
            <label className="flex h-9 min-w-[180px] flex-1 items-center gap-2 rounded-md border border-stone-300 px-2.5 focus-within:border-[#9a7b3c]">
                <Search size={15} className="shrink-0 text-stone-400" />
                <input
                value={q}
                onChange={e => setQ(e.target.value)}
                maxLength={200}
                placeholder="Mã đơn, người nhận, SĐT..."
                aria-label="Tìm kiếm đơn hàng"
                className="w-full min-w-0 bg-transparent text-[11px] outline-none"
                />
            </label>

            {/* Phương thức thanh toán */}
            <select
                value={paymentMethod}
                onChange={e => { setPaymentMethod(e.target.value as PaymentMethod | ''); setPage(0); }}
                aria-label="Phương thức thanh toán"
                className={`${INPUT} w-[125px] shrink-0`}
            >
                <option value="">Phương thức</option>
                {Object.entries(ADMIN_PAYMENT_METHOD).map(([key, label]) => (
                <option key={key} value={key}>{label}</option>
                ))}
            </select>

            {/* Trạng thái thanh toán */}
            <select
                value={paymentStatus}
                onChange={e => { setPaymentStatus(e.target.value as PaymentStatus | ''); setPage(0); }}
                aria-label="Trạng thái thanh toán"
                className={`${INPUT} w-[135px] shrink-0`}
            >
                <option value="">Thanh toán</option>
                {Object.entries(ADMIN_PAYMENT_STATUS).map(([key, item]) => (
                <option key={key} value={key}>{item.label}</option>
                ))}
            </select>

            <select value={returnRequestStatus} aria-label="Yêu cầu hoàn hàng"
              onChange={event => {
                setReturnRequestStatus(event.target.value as OrderReturnRequestStatus | '');
                setPage(0);
              }}
              className={`${INPUT} w-[150px] shrink-0`}>
              <option value="">Yêu cầu hoàn hàng</option>
              {Object.entries(orderReturnRequestLabels).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>

            {/* Sắp xếp */}
            <select
                value={sort}
                onChange={e => { setSort(e.target.value as AdminOrderSort); setPage(0); }}
                aria-label="Sắp xếp đơn hàng"
                className={`${INPUT} w-[115px] shrink-0`}
            >
                <option value="newest">Mới nhất</option>
                <option value="oldest">Cũ nhất</option>
                <option value="total-asc">Giá tăng dần</option>
                <option value="total-desc">Giá giảm dần</option>
            </select>

            {/* Khoảng thời gian */}
            <div className="flex shrink-0 items-center gap-1.5">
                <input
                type="date"
                value={fromDate}
                max={toDate || undefined}
                onChange={e => { setFromDate(e.target.value); setPage(0); }}
                aria-label="Từ ngày"
                title="Từ ngày"
                className={`${INPUT} w-[125px]`}
                />
                <span className="text-xs text-stone-400">–</span>
                <input
                type="date"
                value={toDate}
                min={fromDate || undefined}
                onChange={e => { setToDate(e.target.value); setPage(0); }}
                aria-label="Đến ngày"
                title="Đến ngày"
                className={`${INPUT} w-[125px]`}
                />
            </div>

            {/* Xóa toàn bộ bộ lọc */}
            <button
                type="button"
                onClick={resetFilters}
                disabled={!hasFilters}
                title="Xóa bộ lọc"
                aria-label="Xóa bộ lọc"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-stone-300 text-[#9a7b3c] transition-colors hover:border-[#9a7b3c] hover:bg-[#f6f2e9] disabled:cursor-not-allowed disabled:opacity-30"
            >
                <FilterX size={16} />
            </button>
            </div>
        </div>

        {invalidDate && (
            <p role="alert" className="mt-2 text-[11px] text-red-600">
            Ngày bắt đầu không được lớn hơn ngày kết thúc.
            </p>
        )}
        </div>

        {/* Trạng thái tải, lỗi và dữ liệu */}
        {invalidDate ? (
          <div className="px-5 py-14 text-center text-sm text-stone-500">Vui lòng chọn khoảng thời gian hợp lệ.</div>
        ) : isLoading ? (
          <div className="space-y-3 p-4">
            {Array.from({ length: 5 }, (_, i) => <div key={i} className="h-16 animate-pulse rounded-lg bg-stone-100" />)}
          </div>
        ) : isError ? (
          <div className="flex flex-col items-center px-5 py-14 text-center">
            <AlertCircle size={34} strokeWidth={1.5} className="text-red-400" />
            <p className="mt-3 text-sm font-semibold text-[#0f1f3d]">Không thể tải danh sách đơn hàng</p>
            <p className="mt-1 max-w-md text-xs text-stone-500">{error instanceof Error ? error.message : 'Vui lòng thử lại sau.'}</p>
            <button onClick={() => refetch()} disabled={isFetching} className={`${BUTTON} mt-4`}><RefreshCw size={14} /> Thử lại</button>
          </div>
        ) : (
          <>
            {isFetching && (
              <div className="flex items-center gap-2 border-b border-stone-100 bg-[#faf8f3] px-4 py-2 text-[11px] text-[#9a7b3c]">
                <LoaderCircle size={13} className="animate-spin" /> Đang cập nhật danh sách...
              </div>
            )}

            <AdminOrdersTable rows={rows} />

            {/* Phân trang theo kết quả Backend */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-stone-200 bg-[#f6f2e9] px-4 py-3 text-xs text-stone-600">
              <span>
                Hiển thị <b>{rows.length ? currentPage * PAGE_SIZE + 1 : 0} – {rows.length ? currentPage * PAGE_SIZE + rows.length : 0}</b> trong tổng số <b>{total}</b> đơn hàng
              </span>

              <div className="flex items-center gap-1">
                <button disabled={page === 0 || isFetching} onClick={() => setPage(p => Math.max(0, p - 1))} className="flex items-center gap-1 rounded px-2 py-1.5 hover:bg-white disabled:opacity-30">
                  <ChevronLeft size={15} /> Trước
                </button>

                {pageNumbers.map(number => (
                  <button key={number} disabled={isFetching} aria-current={number === page ? 'page' : undefined} onClick={() => setPage(number)}
                    className={`h-8 w-8 rounded font-medium ${number === page ? 'bg-[#0f1f3d] text-white' : 'hover:bg-white'}`}>
                    {number + 1}
                  </button>
                ))}

                <button disabled={page >= totalPages - 1 || isFetching} onClick={() => setPage(p => p + 1)} className="flex items-center gap-1 rounded px-2 py-1.5 hover:bg-white disabled:opacity-30">
                  Sau <ChevronRight size={15} />
                </button>
              </div>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
