'use client';

import { useState, type FormEvent } from 'react';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { getAuthUser, setAuthUser } from '@/lib/auth/user-storage';
import { userService } from '../../services/user.service';
import type { CustomerProfile } from '../../types/customer-profile.type';

const inputClass = 'mt-1 w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm text-[#0f1f3d] focus:border-[#9a7b3c] focus:outline-none focus:ring-1 focus:ring-[#9a7b3c]';
const buttonClass = 'rounded-lg bg-[#0f1f3d] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#16305c] disabled:opacity-60';

export function CustomerProfileForm({ profile, onSaved }: {
  profile: CustomerProfile;
  onSaved: (profile: CustomerProfile) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const data = new FormData(event.currentTarget);
    const fullName = String(data.get('fullName') ?? '').trim();
    const phone = String(data.get('phone') ?? '').trim();
    setError('');
    setSaved(false);
    if (!fullName) {
      setError('Vui lòng nhập họ và tên.');
      return;
    }

    setBusy(true);
    try {
      const updated = await userService.updateProfile({ fullName, phone });
      const user = getAuthUser();
      if (user?.userId === updated.id && updated.fullName) {
        setAuthUser({ ...user, fullName: updated.fullName });
      }
      onSaved(updated);
      setSaved(true);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Không thể cập nhật hồ sơ.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={save} className="mt-5 space-y-4">
      <fieldset disabled={busy} className="grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-medium">
          Họ và tên
          <input name="fullName" autoComplete="name" required maxLength={100} defaultValue={profile.fullName ?? ''} className={inputClass} />
        </label>
        <label className="text-sm font-medium">
          Số điện thoại
          <input name="phone" type="tel" autoComplete="tel" maxLength={20} defaultValue={profile.phone ?? ''} className={inputClass} />
        </label>
        <label className="text-sm font-medium sm:col-span-2">
          Email
          <input type="email" value={profile.email} readOnly className={inputClass + ' bg-stone-50'} />
          <span className="mt-1 block text-xs text-stone-600">{profile.emailVerified ? 'Đã xác minh' : 'Chưa xác minh'}</span>
        </label>
      </fieldset>
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      {saved && <p role="status" className="text-sm text-emerald-700">Đã cập nhật thông tin tài khoản.</p>}
      <button type="submit" disabled={busy} className={buttonClass}>{busy ? 'Đang lưu…' : 'Lưu thông tin'}</button>
    </form>
  );
}

export function CustomerPasswordForm() {
  const { handleLogout } = useAuth();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const currentPassword = String(data.get('currentPassword') ?? '');
    const newPassword = String(data.get('newPassword') ?? '');
    setError('');
    if (newPassword !== data.get('confirmPassword')) {
      setError('Mật khẩu xác nhận chưa khớp.');
      return;
    }

    setBusy(true);
    try {
      await userService.changePassword({ currentPassword, newPassword });
      form.reset();
      await handleLogout();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Không thể đổi mật khẩu.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="pt-2">
      <p className="mt-2 text-sm text-stone-600">Sau khi đổi mật khẩu, bạn sẽ được chuyển về trang đăng nhập.</p>
      <form onSubmit={save} className="mt-4 space-y-4">
        <fieldset disabled={busy} className="grid gap-4">
          <label className="text-sm font-medium">
            Mật khẩu hiện tại
            <input name="currentPassword" type="password" autoComplete="current-password" required className={inputClass} />
          </label>
          <label className="text-sm font-medium">
            Mật khẩu mới
            <input name="newPassword" type="password" autoComplete="new-password" required minLength={8} maxLength={32} aria-describedby="customer-password-hint" className={inputClass} />
            <span id="customer-password-hint" className="mt-1 block text-xs text-stone-600">8–32 ký tự, gồm chữ hoa, chữ thường, chữ số và ký tự đặc biệt.</span>
          </label>
          <label className="text-sm font-medium">
            Nhập lại mật khẩu mới
            <input name="confirmPassword" type="password" autoComplete="new-password" required className={inputClass} />
          </label>
        </fieldset>
        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
        <button type="submit" disabled={busy} className={buttonClass}>{busy ? 'Đang đổi mật khẩu…' : 'Đổi mật khẩu'}</button>
      </form>
    </div>
  );
}
