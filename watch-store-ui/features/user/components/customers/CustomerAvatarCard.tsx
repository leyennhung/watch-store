'use client';

import Image from 'next/image';
import { Camera, KeyRound } from 'lucide-react';
import { useState, type ChangeEvent } from 'react';
import { userService } from '../../services/user.service';
import type { CustomerProfile } from '../../types/customer-profile.type';

const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

export default function CustomerAvatarCard({ profile, onUploaded, passwordOpen, onTogglePassword }: {
  profile: CustomerProfile;
  onUploaded: (url: string) => void;
  passwordOpen: boolean;
  onTogglePassword: () => void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);
  const initials = (profile.fullName?.trim() || profile.email).slice(0, 1).toLocaleUpperCase('vi-VN');

  async function upload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = '';
    if (!file || busy) return;

    setError('');
    setSaved(false);
    if (!allowedTypes.includes(file.type) || file.size === 0 || file.size > 5 * 1024 * 1024) {
      setError('Chọn ảnh JPG, PNG, WebP hoặc GIF có dung lượng tối đa 5 MB.');
      return;
    }

    setBusy(true);
    try {
      const { url } = await userService.uploadAvatar(file);
      onUploaded(url);
      setSaved(true);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Không thể cập nhật ảnh đại diện.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section aria-label="Ảnh đại diện" className="overflow-hidden rounded-3xl bg-[#0f1f3d] text-white shadow-sm">
      <div className="flex flex-col items-center gap-4 bg-gradient-to-br from-[#1c365d] via-[#0f1f3d] to-[#0f1f3d] px-5 pb-6 pt-8 text-center">
        <div className="relative grid aspect-square w-48 max-w-full place-items-center overflow-hidden rounded-full border-4 border-[#c5a76a] bg-[#f6f2e9] font-display text-6xl text-[#0f1f3d] ring-4 ring-white/10 lg:w-56">
          {profile.avatarUrl
            ? <Image src={profile.avatarUrl} alt="Ảnh đại diện của bạn" fill sizes="(min-width: 1024px) 224px, 192px" unoptimized className="object-cover" />
            : <span aria-hidden="true">{initials}</span>}
        </div>
        {profile.fullName && <h2 className="break-words font-display text-2xl">{profile.fullName}</h2>}
        <label className="relative inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#e5c98e] px-4 py-2.5 text-sm font-semibold text-[#0f1f3d] transition hover:bg-[#f1dbaf] focus-within:ring-2 focus-within:ring-white">
          <Camera size={16} aria-hidden="true" />
          {busy ? 'Đang tải ảnh…' : 'Cập nhật ảnh đại diện'}
          <input type="file" accept={allowedTypes.join(',')} disabled={busy} onChange={upload} className="sr-only" />
        </label>
        {error && <p role="alert" className="text-sm text-red-200">{error}</p>}
        {saved && <p role="status" className="text-sm text-emerald-200">Đã cập nhật ảnh đại diện.</p>}
      </div>
      <button
        type="button"
        aria-expanded={passwordOpen}
        aria-controls="customer-password-panel"
        onClick={onTogglePassword}
        className="flex w-full items-center justify-center gap-2 border-t border-white/15 px-4 py-4 text-sm font-semibold transition hover:bg-white/10 focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-[#e5c98e]"
      >
        <KeyRound size={16} aria-hidden="true" />
        {passwordOpen ? 'Đóng form đổi mật khẩu' : 'Đổi mật khẩu'}
      </button>
    </section>
  );
}
