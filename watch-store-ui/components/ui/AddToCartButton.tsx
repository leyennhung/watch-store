'use client';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useStore } from '../StoreProvider';

type Props = {
  id: string;
  /** Số lượng tối đa được phép mua (thường là availableQty). Bỏ trống = không giới hạn. */
  max?: number;
  disabled?: boolean;
  className?: string;
  children?: ReactNode;
};

export default function AddToCartButton({ id, max, disabled, className = '', children }: Props) {
  const { addToCart, cart } = useStore();
  const [done, setDone] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const inCartQty = cart.find((l) => l.id === id)?.qty ?? 0;
  const atMax = max !== undefined && inCartQty >= max;

  function handle() {
    if (atMax) return;
    addToCart(id);
    setDone(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setDone(false), 1500);
  }

  return (
    <button type="button" disabled={disabled || atMax} onClick={handle} className={className}>
      {atMax ? 'Đã đủ trong giỏ' : done ? '✓ Đã thêm' : children ?? 'Thêm vào giỏ'}
    </button>
  );
}