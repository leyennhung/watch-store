'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { Barcode, X, Search, LoaderCircle, Check, ChevronLeft, ChevronRight, AlertCircle } from 'lucide-react';
import { useAvailableSerials } from '../../hooks/useAdminOrderSerials';

type Props = {
  userId: string;
  orderId: string;
  itemId: number;
  remaining: number;
  canAssign: boolean;
  isSubmitting: boolean;
  error?: string;
  onClose: () => void;
  onConfirm: (ids: number[]) => void;
};

const PAGE_SIZE = 8;

export default function AdminSerialSelectDialog({
  userId, orderId, itemId, remaining, canAssign,
  isSubmitting, error, onClose, onConfirm,
}: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  const [q, setQ] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [selected, setSelected] = useState<number[]>([]);

  // Tải danh sách serial khả dụng.
  const { data, isLoading, isError, isFetching, refetch } = useAvailableSerials(
    userId, orderId, itemId,
    { q: search, page, size: PAGE_SIZE },
    canAssign,
  );

  const rows = data?.data ?? [];
  const totalElements = data?.totalElements ?? 0;
  const totalPages = Math.max(Math.ceil(totalElements / PAGE_SIZE), 1);
  const isSearching = q.trim() !== search;
  const isBusy = isSubmitting || isFetching || isSearching;

  // Điều chỉnh trang khi số lượng serial khả dụng giảm.
  if (data && !isFetching && page >= totalPages) {
    setPage(totalPages - 1);
  }

  // Mở dialog và giải phóng khi component unmount.
  useEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();

    return () => dialog?.close();
  }, []);

  // Debounce tìm kiếm serial.
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSearch(q.trim());
      setPage(0);
    }, 300);

    return () => window.clearTimeout(timer);
  }, [q]);

  // Chọn hoặc bỏ chọn serial, không vượt số lượng còn thiếu.
  function toggleSerial(id: number) {
    if (isBusy || !canAssign) return;

    setSelected(prev => {
      if (prev.includes(id)) return prev.filter(value => value !== id);
      return prev.length < remaining ? [...prev, id] : prev;
    });
  }

  // Kiểm tra điều kiện gửi yêu cầu phân bổ.
  const canSubmit =
    canAssign && selected.length > 0 &&
    selected.length <= remaining && Boolean(data) &&
    !isBusy && !isLoading && !isError;

  // Gửi danh sách serial và xóa lựa chọn cũ.
  function handleConfirm() {
    if (!canSubmit) return;

    const ids = [...selected];
    setSelected([]);
    onConfirm(ids);
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={e => {
        e.preventDefault();
        if (!isSubmitting) onClose();
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-lg overflow-hidden rounded-xl bg-white p-0 shadow-2xl backdrop:bg-black/40"
    >
      {/* Tiêu đề */}
      <div className="flex items-center justify-between border-b border-stone-200 bg-[#faf8f3] p-4">
        <div className="flex items-center gap-3">
          <Barcode size={23} className="text-[#9a7b3c]" />
          <div>
            <h2 id={titleId} className="text-base font-semibold text-[#0f1f3d]">Chọn Serial Number</h2>
            <p className="mt-0.5 text-xs text-stone-500">Chọn tối đa {remaining} serial khả dụng</p>
          </div>
        </div>

        <button type="button" aria-label="Đóng" disabled={isSubmitting} onClick={onClose}
          className="rounded-md p-2 text-stone-500 hover:bg-stone-100 disabled:opacity-40">
          <X size={18} />
        </button>
      </div>

      <div className="space-y-3 p-4">

        {/* Tìm kiếm serial */}
        <div className="relative">
          <Search size={16} className="absolute left-3 top-3 text-stone-400" />
          <input
            value={q} onChange={e => setQ(e.target.value)}
            disabled={isSubmitting || !canAssign}
            placeholder="Tìm theo Serial Number..."
            aria-label="Tìm kiếm serial"
            className="h-10 w-full rounded-lg border border-stone-200 pl-9 pr-3 text-sm outline-none focus:border-[#9a7b3c]"
          />
        </div>

        {/* Thống kê lựa chọn */}
        <div className="flex items-center justify-between text-xs text-stone-500">
          <span>{totalElements} serial khả dụng</span>

          <div className="flex items-center gap-2">
            <span className="font-semibold text-[#9a7b3c]">
              Đã chọn {selected.length}/{remaining}
            </span>

            {selected.length > 0 && (
              <button type="button" disabled={isSubmitting} onClick={() => setSelected([])}
                className="text-stone-500 underline disabled:opacity-40">
                Bỏ chọn
              </button>
            )}
          </div>
        </div>

        {/* Danh sách serial khả dụng */}
        <div className="max-h-[40vh] min-h-32 space-y-2 overflow-y-auto">
          {!canAssign ? (
            <p className="rounded-lg bg-amber-50 p-3 text-xs text-amber-700">
              Đơn hàng không còn đủ điều kiện phân bổ serial.
            </p>
          ) : isLoading || isSearching ? (
            <div className="flex justify-center py-10">
              <LoaderCircle size={22} className="animate-spin text-[#9a7b3c]" />
            </div>
          ) : isError ? (
            <div className="rounded-lg bg-red-50 p-4 text-center text-xs text-red-700">
              Không thể tải danh sách serial.
              <button type="button" disabled={isBusy} onClick={() => void refetch()}
                className="ml-2 underline disabled:opacity-40">
                Thử lại
              </button>
            </div>
          ) : rows.length === 0 ? (
            <p className="py-10 text-center text-sm text-stone-500">
              Không có serial khả dụng.
            </p>
          ) : rows.map(serial => {
            const active = selected.includes(serial.serialId);

            return (
              <button
                key={serial.serialId} type="button" aria-pressed={active}
                disabled={isBusy || (!active && selected.length >= remaining)}
                onClick={() => toggleSerial(serial.serialId)}
                className={`flex w-full items-center gap-3 rounded-lg border p-3 text-left transition-colors disabled:opacity-50 ${
                  active ? 'border-[#9a7b3c] bg-[#faf8f3]' : 'border-stone-200 hover:bg-stone-50'
                }`}
              >
                <Barcode size={18} className="shrink-0 text-[#9a7b3c]" />

                <div className="min-w-0 flex-1">
                  <p className="break-all text-sm font-semibold text-[#0f1f3d]">{serial.serialNumber}</p>
                  <p className="mt-0.5 text-xs text-green-700">Có trong kho</p>
                </div>

                <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border ${
                  active ? 'border-[#9a7b3c] bg-[#9a7b3c] text-white' : 'border-stone-300'
                }`}>
                  {active && <Check size={14} />}
                </span>
              </button>
            );
          })}
        </div>

        {/* Phân trang */}
        <div className="flex items-center justify-between border-t border-stone-100 pt-3">
          <button type="button" aria-label="Trang trước"
            disabled={page === 0 || isBusy || !canAssign}
            onClick={() => setPage(p => Math.max(p - 1, 0))}
            className="rounded-md border border-stone-200 p-1.5 disabled:opacity-40">
            <ChevronLeft size={17} />
          </button>

          <span className="text-xs text-stone-500">
            Trang {page + 1}/{totalPages}
          </span>

          <button type="button" aria-label="Trang sau"
            disabled={page + 1 >= totalPages || isBusy || !canAssign}
            onClick={() => setPage(p => Math.min(p + 1, totalPages - 1))}
            className="rounded-md border border-stone-200 p-1.5 disabled:opacity-40">
            <ChevronRight size={17} />
          </button>
        </div>

        {/* Lỗi khi phân bổ serial */}
        {error && (
          <div role="alert" className="flex items-start gap-2 rounded-lg bg-red-50 p-3 text-xs text-red-700">
            <AlertCircle size={15} className="shrink-0" />
            <span>{error}</span>
          </div>
        )}
      </div>

      {/* Thao tác xác nhận */}
      <div className="flex gap-2 border-t border-stone-200 p-4">
        <button type="button" disabled={isSubmitting} onClick={onClose}
          className="h-10 flex-1 rounded-lg border border-stone-200 text-sm font-medium disabled:opacity-40">
          Quay lại
        </button>

        <button type="button" disabled={!canSubmit} onClick={handleConfirm}
          className="flex h-10 flex-1 items-center justify-center gap-2 rounded-lg bg-[#0f1f3d] text-sm font-medium text-white disabled:opacity-50">
          {isSubmitting ? (
            <>
              <LoaderCircle size={16} className="animate-spin" />
              Đang phân bổ...
            </>
          ) : `Gán ${selected.length} serial`}
        </button>
      </div>
    </dialog>
  );
}