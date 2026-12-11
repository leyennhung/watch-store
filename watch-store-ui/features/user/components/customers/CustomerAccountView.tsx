'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuthUser } from '@/features/auth/hooks/useAuthUser';
import { customerProfileQuery } from '../../services/user.service';
import type { CustomerProfile } from '../../types/customer-profile.type';
import { CustomerPasswordForm, CustomerProfileForm } from './CustomerAccountForms';
import CustomerAvatarCard from './CustomerAvatarCard';

export default function CustomerAccountView({ googleStatus, facebookStatus }: { googleStatus?: string; facebookStatus?: string }) {
  const { userId, isCustomer, isLoading } = useAuthUser();
  const [passwordOpenFor, setPasswordOpenFor] = useState<string | null>(null);
  const queryClient = useQueryClient();
  const profileOptions = customerProfileQuery(!isLoading && isCustomer ? userId : null);
  const profileKey = profileOptions.queryKey;
  const profile = useQuery(profileOptions);

  if (isLoading) return <p role="status" className="p-6 text-sm text-stone-600">Đang kiểm tra tài khoản…</p>;
  if (!isCustomer || !userId) return (
    <main className="mx-auto max-w-3xl p-6">
      <h1 className="font-display text-3xl">Thông tin tài khoản</h1>
      <p className="mt-3 text-sm text-stone-600">Đăng nhập bằng tài khoản khách hàng để quản lý hồ sơ.</p>
      {!userId && <Link href="/login" className="mt-3 inline-block font-semibold text-[#8a6a2d]">Đăng nhập</Link>}
    </main>
  );

  return (
    <main className="mx-auto max-w-6xl space-y-6 px-4 py-10 text-[#0f1f3d] md:px-6 md:py-14">
      <header className="border-b border-stone-200 pb-5">
        <div aria-hidden="true" className="mb-4 h-1 w-12 rounded-full bg-[#c5a76a]" />
        <h1 className="font-display text-4xl sm:text-4xl">Thông tin tài khoản</h1>
      </header>
      <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-stone-200 bg-white p-5">
        <h2 className="text-sm font-semibold">Tài khoản liên kết</h2>
        <div className="flex flex-wrap gap-2">
        <a href="/api/auth/google?mode=link" className="rounded-full border border-stone-200 px-4 py-2 text-sm font-semibold hover:bg-stone-50">
          Liên kết Google
        </a>
        <a href="/api/auth/facebook?mode=link" className="rounded-full border border-stone-200 px-4 py-2 text-sm font-semibold hover:bg-stone-50">
          Liên kết Facebook
        </a>
        </div>
        {facebookStatus && (
          <p role="status" className="w-full text-sm text-stone-700">
            {facebookStatus === 'linked' ? 'Đã liên kết tài khoản Facebook.'
              : facebookStatus === 'session' ? 'Phiên đã thay đổi. Hãy đăng nhập lại rồi thử liên kết.'
                : facebookStatus === 'forbidden' ? 'Hãy chọn Facebook có cùng email với hồ sơ và cấp quyền chia sẻ email.'
                  : facebookStatus === 'link-conflict' ? 'Tài khoản đã có liên kết Facebook khác.'
                    : facebookStatus === 'cancelled' ? 'Bạn đã hủy liên kết Facebook.'
                      : 'Không thể liên kết Facebook. Vui lòng thử lại.'}
          </p>
        )}
        {googleStatus && (
          <p role="status" className="w-full text-sm text-stone-700">
            {googleStatus === 'linked' ? 'Đã liên kết tài khoản Google.'
              : googleStatus === 'session' ? 'Phiên đã thay đổi. Hãy đăng nhập lại rồi thử liên kết.'
                : googleStatus === 'forbidden' ? 'Hãy chọn tài khoản Google có cùng email với hồ sơ của bạn.'
                  : googleStatus === 'link-conflict' ? 'Tài khoản đã có liên kết Google khác.'
                    : googleStatus === 'cancelled' ? 'Bạn đã hủy liên kết Google.'
                      : 'Không thể liên kết Google. Vui lòng thử lại.'}
          </p>
        )}
      </section>
      <div className={profile.data ? 'grid items-start gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]' : ''}>
        {profile.data && (
          <CustomerAvatarCard
            key={userId}
            profile={profile.data}
            passwordOpen={passwordOpenFor === userId}
            onTogglePassword={() => setPasswordOpenFor((current) => current === userId ? null : userId)}
            onUploaded={(avatarUrl) => queryClient.setQueryData<CustomerProfile>(profileKey, (current) =>
              current && { ...current, avatarUrl }
            )}
          />
        )}
        <div className="flex min-w-0 flex-col gap-6">
          <section className="rounded-3xl border border-stone-400 bg-white p-6 shadow-sm sm:p-10">
            <h2 className="font-display text-2xl">Hồ sơ cá nhân</h2>
            {profile.isPending ? <p role="status" className="mt-3 text-sm text-stone-600">Đang tải hồ sơ…</p>
              : profile.isError ? <div role="alert" className="mt-3 flex flex-wrap gap-3 text-sm text-red-700">
                {profile.error.message}
                <button type="button" className="underline" onClick={() => void profile.refetch()}>Thử lại</button>
              </div> : (
                <CustomerProfileForm
                  key={userId}
                  profile={profile.data}
                  onSaved={(updated) => queryClient.setQueryData<CustomerProfile>(profileKey, (current) =>
                    current ? { ...current, fullName: updated.fullName, phone: updated.phone } : updated
                  )}
                />
              )}
          </section>
          <section id="customer-password-panel" hidden={passwordOpenFor !== userId || !profile.data}
            aria-labelledby="customer-password-heading"
            className="rounded-3xl border border-[#dfcda8] bg-[#fbf8f2] p-6 shadow-sm sm:p-8">
            {passwordOpenFor === userId && profile.data && (
              <>
                <h2 id="customer-password-heading" className="font-display text-2xl">Đổi mật khẩu</h2>
                <CustomerPasswordForm key={userId} />
              </>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
