'use client';

import { useState, type FormEvent } from 'react';
import { adminUserService } from '@/features/user/services/admin-user.service';
import type { AdminUser } from '@/features/user/types/admin-user.type';

type Props = {
  customer: AdminUser;
  accountType?: 'customer' | 'staff';
  onClose: () => void;
  onDone: (message: string) => void;
};

export default function LockDialog({
  customer,
  accountType = 'customer',
  onClose,
  onDone,
}: Props) {
  const isUnlock = customer.status === 'LOCKED';
  const accountLabel = accountType === 'staff' ? 'nhân viên' : 'khách hàng';

  const [reason, setReason] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const value = reason.trim();

    if (!value) {
      setError(
        isUnlock
          ? 'Vui lòng nhập lý do mở khóa tài khoản.'
          : 'Vui lòng nhập lý do khóa tài khoản.',
      );
      return;
    }

    setBusy(true);
    setError('');

    try {
      await adminUserService.updateStatus(customer.id, {
        status: isUnlock ? 'ACTIVE' : 'LOCKED',
        reason: value,
      });

      onDone(
        `Đã ${isUnlock ? 'mở khóa' : 'khóa'} tài khoản "${
          customer.fullName || customer.email
        }" thành công.`,
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : `Không thể ${isUnlock ? 'mở khóa' : 'khóa'} tài khoản.`,
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="status-dialog-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
    >
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
        <h2
          id="status-dialog-title"
          className="font-display text-xl text-[#0f1f3d]"
        >
          {isUnlock ? 'Mở khóa tài khoản?' : 'Khóa tài khoản?'}
        </h2>

        <p className="mt-3 text-sm text-stone-600">
          Bạn đang thực hiện thao tác{' '}
          <strong>{isUnlock ? 'mở khóa' : 'khóa'}</strong>{' '}
          tài khoản của{' '}
          <strong>
            {customer.fullName || customer.email}
          </strong>.
        </p>

        <div
            className={`mt-4 rounded-lg border px-3 py-3 text-xs ${
                isUnlock
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                : 'border-red-200 bg-red-50 text-red-800'
            }`}
            >
            {isUnlock
                ? `Sau khi mở khóa, ${accountLabel} có thể đăng nhập lại. Các phiên đăng nhập cũ không được khôi phục.`
                : `Sau khi khóa, ${accountLabel} sẽ không thể đăng nhập và các phiên đăng nhập hiện tại sẽ bị thu hồi.`}
            </div>

        <label
          htmlFor="status-reason"
          className="mt-5 block text-xs font-semibold text-stone-700"
        >
          Lý do {isUnlock ? 'mở khóa' : 'khóa'} tài khoản *
        </label>

        <textarea
          id="status-reason"
          rows={3}
          maxLength={500}
          value={reason}
          onChange={(event) => {
            setReason(event.target.value);
            if (error) setError('');
          }}
          disabled={busy}
          placeholder={
            isUnlock
              ? 'Nhập lý do mở khóa tài khoản...'
              : 'Nhập lý do khóa tài khoản...'
          }
          className="mt-2 w-full rounded border border-stone-300 bg-[#f6f2e9] px-3 py-2.5 text-sm outline-none focus:border-[#9a7b3c] disabled:opacity-60"
        />

        {error && (
          <p role="alert" className="mt-2 text-xs text-red-600">
            {error}
          </p>
        )}

        <div className="mt-6 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            className="rounded border border-stone-300 px-4 py-2.5 text-xs disabled:opacity-50"
          >
            Hủy
          </button>

          <button
            type="submit"
            disabled={busy || !reason.trim()}
            className={`rounded px-4 py-2.5 text-xs font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50 ${
              isUnlock
                ? 'bg-emerald-600 hover:bg-emerald-700'
                : 'bg-red-600 hover:bg-red-700'
            }`}
          >
            {busy
              ? isUnlock
                ? 'Đang mở khóa...'
                : 'Đang khóa...'
              : isUnlock
                ? 'Xác nhận mở khóa'
                : 'Xác nhận khóa'}
          </button>
        </div>
      </form>
    </div>
  );
}
