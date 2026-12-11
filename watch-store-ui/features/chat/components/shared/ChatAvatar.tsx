'use client';

import { Headset, UserRound } from 'lucide-react';

/** Avatar tròn nhỏ; ảnh đại diện (nếu có) hoặc biểu tượng theo phía người gửi. */
export default function ChatAvatar({ name, avatarUrl, support }: { name?: string; avatarUrl?: string; support?: boolean }) {
  if (avatarUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={avatarUrl} alt={name ?? ''} className="h-7 w-7 shrink-0 rounded-full border border-stone-200 object-cover" loading="lazy" />
    );
  }
  return (
    <span
      aria-hidden
      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${support ? 'bg-[#0f1f3d] text-[#e9d9b2]' : 'bg-[#f6f2e9] text-[#9a7b3c]'}`}
    >
      {support ? <Headset size={14} /> : <UserRound size={14} />}
    </span>
  );
}
