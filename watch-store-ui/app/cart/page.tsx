import CartView from '@/features/cart/components/CartView';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Giỏ hàng — WINNIEE' };

export default function CartPage() {
  return (
    <main>
      <CartView />
    </main>
  );
}