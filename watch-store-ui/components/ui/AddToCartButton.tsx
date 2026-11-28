'use client';

import { useRouter, usePathname } from 'next/navigation';
import { toast } from 'sonner';

import { useAuthUser } from '@/features/auth/hooks/useAuthUser';
import { useCart } from '@/features/cart/hooks/useCart';

interface AddToCartButtonProps {
  variantId: number | null;
  quantity?: number;
  disabled?: boolean;
  className?: string;
  children?: React.ReactNode;
}

export default function AddToCartButton({
  variantId,
  quantity = 1,
  disabled = false,
  className = '',
  children = 'Thêm vào giỏ hàng',
}: AddToCartButtonProps) {
  const router = useRouter();
  const pathname = usePathname();

  const {
    userId,
    isAuthenticated,
    isCustomer,
    isLoading: isLoadingAuth,
  } = useAuthUser();

  const {
    addItem,
    isAdding,
  } = useCart(isCustomer ? userId : null);

  // Kiểm tra variant
  const invalidVariant =
    variantId === null ||
    !Number.isSafeInteger(variantId) ||
    variantId <= 0;

  // Kiểm tra số lượng
  const invalidQuantity =
    !Number.isSafeInteger(quantity) ||
    quantity < 1;

  // Trạng thái button
  const isDisabled =
    disabled ||
    isLoadingAuth ||
    isAdding ||
    invalidVariant ||
    invalidQuantity;

  const handleAddToCart = async () => {
    if (isDisabled || variantId === null) {
      return;
    }

    // Chưa đăng nhập
    if (!isAuthenticated) {
      toast.info('Vui lòng đăng nhập', {
        description:
          'Bạn cần đăng nhập để thêm sản phẩm vào giỏ hàng.',
      });

      router.push(
        `/login?redirect=${encodeURIComponent(pathname)}`,
      );

      return;
    }

    // Chỉ Customer được sử dụng giỏ hàng
    if (!isCustomer) {
      toast.error('Không thể thêm vào giỏ hàng', {
        description:
          'Chức năng giỏ hàng chỉ dành cho khách hàng.',
      });

      return;
    }

    try {
      await addItem(variantId, quantity);

      // Thông báo thành công
      toast.success('Đã thêm vào giỏ hàng', {
        description:
          'Sản phẩm đã được thêm vào giỏ hàng của bạn.',
        action: {
          label: 'Xem giỏ hàng',
          onClick: () => router.push('/cart'),
        },
        duration: 3000,
      });
    } catch (error) {
      // Thông báo thất bại
      toast.error('Không thể thêm vào giỏ hàng', {
        description:
          error instanceof Error
            ? error.message
            : 'Đã xảy ra lỗi. Vui lòng thử lại.',
      });
    }
  };

  return (
    <button
      type="button"
      onClick={handleAddToCart}
      disabled={isDisabled}
      aria-busy={isAdding}
      className={className}
    >
      {isAdding ? 'Đang thêm…' : children}
    </button>
  );
}