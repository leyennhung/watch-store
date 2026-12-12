'use client';

import { useRouter } from 'next/navigation';
import { Heart } from 'lucide-react';
import { useAuthUser } from '@/features/auth/hooks/useAuthUser';
import { useWishlist, useWishlistItem } from '@/features/wishlist/hooks/useWishlist';

export default function WishlistButton({ id, className = '' }: { id: string | number; className?: string }) {
  const router = useRouter();
  const { userId, isCustomer, isAuthenticated, isLoading } = useAuthUser();
  const customerId = isCustomer ? userId : null;
  const productId = Number(id);
  const wishlist = useWishlist(customerId);
  const { setSaved, pending } = useWishlistItem(customerId, productId);
  const saved = !!wishlist.data?.some(item => item.productId === productId);
  const disabled = isLoading || pending || !Number.isSafeInteger(productId) || productId <= 0
    || (isAuthenticated && !customerId) || (!!customerId && wishlist.isPending);
  const label = saved ? 'Bỏ yêu thích' : 'Thêm vào yêu thích';

  return (
    <button type="button" disabled={disabled} aria-pressed={saved} aria-label={label} title={label}
      onClick={() => {
        if (!isAuthenticated) router.push('/login');
        else setSaved(!saved);
      }}
      className={'leading-none transition disabled:opacity-50 ' +
        (saved ? 'text-[#9a7b3c]' : 'text-stone-500 hover:text-[#9a7b3c]') + ' ' + className}>
      <Heart size={18} fill={saved ? 'currentColor' : 'none'} aria-hidden="true" />
    </button>
  );
}
