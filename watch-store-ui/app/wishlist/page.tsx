import type { Metadata } from 'next';
import WishlistView from '@/features/wishlist/components/WishlistView';

export const metadata: Metadata = {
  title: 'Danh sách yêu thích',
  robots: { index: false, follow: false },
};

export default function WishlistPage() {
  return <WishlistView />;
}
