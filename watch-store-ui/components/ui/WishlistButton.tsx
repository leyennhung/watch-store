'use client';
import { useStore } from '../StoreProvider';

// Nút tim dùng lại nhiều nơi (thẻ sản phẩm, trang chi tiết, ...)
export default function WishlistButton({ id, className = '' }: { id: string; className?: string }) {
  const { inWishlist, toggleWishlist } = useStore();
  const on = inWishlist(id);
  return (
    <button
      type="button"
      onClick={() => toggleWishlist(id)}
      aria-pressed={on}
      aria-label={on ? 'Bỏ yêu thích' : 'Thêm vào yêu thích'}
      className={`leading-none transition ${on ? 'text-[#9a7b3c]' : 'text-stone-400 hover:text-stone-700'} ${className}`}
    >
      {on ? '♥' : '♡'}
    </button>
  );
}