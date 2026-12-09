
'use client';

import { useEffect, useId, useRef, useState } from 'react';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { ImageOff, Minus, Plus, X } from 'lucide-react';
import { useAuthUser } from '@/features/auth/hooks/useAuthUser';
import { useCart } from '@/features/cart/hooks/useCart';
import { formatVND } from '@/lib/format';
import { productDetailService } from '../services/products/product.service';
import type { ProductDetail, ProductVariant } from '../types/product.type';

type Props = {
  slug: string;
  product?: ProductDetail;
  initialVariantId?: number;
  initialQuantity?: number;
  className?: string;
  disabled?: boolean;
};

const baseActionClass ='min-h-11 rounded-lg px-4 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9a7b3c] disabled:cursor-not-allowed disabled:opacity-50';
const buyNowClass = `${baseActionClass} bg-[#0f1f3d] text-white hover:bg-[#1b3157]`;
const checkoutClass = `${baseActionClass} bg-[#e3bd70] text-[#0f1f3d] hover:bg-[#f4d69f]`;

function isAvailable(variant: ProductVariant) {
  return variant.status === 'ACTIVE' && variant.availableQuantity > 0;
}

export default function BuyNowButton({className = '', disabled = false, ...dialogProps}: Props) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button type="button" aria-haspopup="dialog" disabled={disabled}
        onClick={() => setOpen(true)} className={`${buyNowClass} ${className}`}>
        Mua ngay
      </button>

      {open && <BuyNowDialog {...dialogProps} onClose={() => setOpen(false)} />}
    </>
  );
}

function useBuyNowCheckout(variantId: number | undefined, quantity: number, disabled = false) {
  const submitting = useRef(false);
  const router = useRouter();
  const pathname = usePathname();
  const auth = useAuthUser();
  const cart = useCart(auth.isCustomer ? auth.userId : null);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const existingItem = cart.items.find(item => item.variantId === variantId);
  const checkoutDisabled = disabled || !variantId || !Number.isSafeInteger(quantity) || quantity < 1
    || busy || auth.isLoading || cart.isLoading || cart.isUpdating;

  async function goToCheckout() {
    if (!variantId || checkoutDisabled || submitting.current) return;

    if (!auth.isAuthenticated) {
      router.push(`/login?redirect=${encodeURIComponent(pathname)}`);
      return;
    }

    if (!auth.isCustomer) {
      setError('Vui lòng dùng tài khoản khách hàng để mua sản phẩm.');
      return;
    }

    submitting.current = true;
    setBusy(true);
    setError('');

    try {
      const latest = await cart.refetch();

      if (latest.isError || !latest.data) {
        throw new Error('Không tải được giỏ hàng. Vui lòng thử lại.');
      }

      const current = latest.data.items.find(item => item.variantId === variantId);

      // Kiểm tra số lượng trong giỏ hàng trước khi ghi đè.
      if (current && current.quantity !== quantity
        && (current.id !== existingItem?.id || current.quantity !== existingItem.quantity)) {
        throw new Error('Giỏ hàng vừa thay đổi. Vui lòng kiểm tra số lượng rồi thử lại.');
      }

      const result = !current
        ? await cart.addItem(variantId, quantity)
        : current.quantity === quantity
          ? latest.data
          : await cart.updateItem(current.id, quantity);

      const checkoutItem = result.items.find(item => item.variantId === variantId);

      if (!checkoutItem?.purchasable || checkoutItem.quantity !== quantity) {
        throw new Error('Số lượng mua đã thay đổi. Vui lòng kiểm tra giỏ hàng.');
      }

      const query = new URLSearchParams({ cartItemIds: String(checkoutItem.id) });
      router.push(`/checkout?${query}`);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Không thể chuyển đến thanh toán.');
      submitting.current = false;
      setBusy(false);
    }
  }

  return { busy, error, setError, existingItem, checkoutDisabled, goToCheckout };
}

export function DirectBuyNowButton({ variantId, quantity, disabled }: {
  variantId: number | undefined;
  quantity: number;
  disabled: boolean;
}) {
  const { busy, error, existingItem, checkoutDisabled, goToCheckout } =
    useBuyNowCheckout(variantId, quantity, disabled);

  return (
    <div className="min-w-0">
      <button type="button" disabled={checkoutDisabled} aria-busy={busy}
        onClick={() => void goToCheckout()} className={`${buyNowClass} w-full py-3.5`}>
        {busy ? 'Đang chuyển…' : 'Mua ngay'}
      </button>
      {error && <p role="alert" className="mt-2 text-xs font-medium text-red-700">{error}</p>}
      {!error && !disabled && existingItem && existingItem.quantity !== quantity && (
        <p className="mt-2 text-xs font-normal text-stone-600">
          Mua ngay sẽ cập nhật số lượng phiên bản này trong giỏ thành {quantity}.
        </p>
      )}
    </div>
  );
}

function BuyNowDialog({
  slug, product, initialVariantId, initialQuantity = 1, onClose,
}: Omit<Props, 'className' | 'disabled'> & { onClose: () => void }) {
  const titleId = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const [variantId, setVariantId] = useState(initialVariantId);
  const [quantity, setQuantity] = useState(
    Number.isSafeInteger(initialQuantity) && initialQuantity > 0 ? initialQuantity : 1,
  );

  const detail = useQuery({
    queryKey: ['buy-now-product', slug],
    queryFn: () => productDetailService.getBySlug(slug),
    enabled: product === undefined,
    retry: false,
  });

  useEffect(() => {
    const element = dialog.current;
    if (element && !element.open) element.showModal();
  }, []);

  const currentProduct = product ?? detail.data;
  const variants = currentProduct?.variants ?? [];
  const selected = currentProduct?.status === 'ACTIVE'
    ? variants.find(variant => variant.id === variantId && isAvailable(variant))
      ?? variants.find(isAvailable)
    : undefined;
  const stock = selected?.availableQuantity ?? 0;
  const selectedQuantity = Math.min(quantity, stock);
  const unitPrice = selected ? selected.salePrice ?? selected.originalPrice : 0;
  const imageUrl = selected?.images.find(image => image.type === 'MAIN')?.url
    ?? currentProduct?.images.find(image => image.type === 'MAIN')?.url
    ?? selected?.images[0]?.url
    ?? currentProduct?.images[0]?.url;
  const { busy, error, setError, existingItem, checkoutDisabled, goToCheckout } =
    useBuyNowCheckout(selected?.id, selectedQuantity);

  return (
    <dialog ref={dialog} aria-labelledby={titleId} onClose={onClose}
      onCancel={event => { if (busy) event.preventDefault(); }}
      onClick={event => {
        if (event.target === event.currentTarget && !busy) event.currentTarget.close();
      }}
      className="fixed inset-0 m-auto max-h-[85dvh] w-[calc(100%-2rem)] max-w-xl overflow-y-auto rounded-2xl border border-[#e8dfce] bg-white p-0 text-[#0f1f3d] shadow-2xl backdrop:bg-[#071224]/70 backdrop:backdrop-blur-sm">

      {/* Tiêu đề popup */}
      <header className="flex items-center justify-between gap-3 border-b border-[#e8dfce] px-5 py-4 sm:px-6">
        <h2 id={titleId} className="font-display text-2xl font-semibold text-[#0f1f3d]">
          Mua ngay
        </h2>

        <button type="button" aria-label="Đóng" disabled={busy}
          onClick={() => dialog.current?.close()}
          className="grid size-9 place-items-center rounded-lg border border-stone-200 text-stone-500 transition-colors hover:border-[#9a7b3c] hover:bg-[#f5f1e8] hover:text-[#0f1f3d] disabled:opacity-50">
          <X size={18} aria-hidden="true" />
        </button>
      </header>

      {/* Loading và lỗi tải sản phẩm */}
      {!currentProduct && (
        <div className="p-5 text-sm text-stone-600" role={detail.isError ? 'alert' : 'status'}>
          {detail.isError ? (
            <>
              Không tải được sản phẩm.{' '}
              <button type="button" className="font-semibold text-[#9a7b3c] underline"
                onClick={() => void detail.refetch()}>
                Thử lại
              </button>
            </>
          ) : 'Đang tải sản phẩm…'}
        </div>
      )}

      {currentProduct && (
        <form className="grid gap-5 p-5 sm:grid-cols-[160px_minmax(0,1fr)] sm:p-6"
          onSubmit={event => { event.preventDefault(); void goToCheckout(); }}>

          {/* Hình ảnh sản phẩm */}
          <div className="relative mx-auto grid aspect-square w-full max-w-45 self-start place-items-center overflow-hidden rounded-xl border border-[#e8dfce] bg-[#faf8f3]">
            {imageUrl ? (
              <Image src={imageUrl} alt={currentProduct.name} fill unoptimized
                sizes="(max-width: 639px) 180px, 160px" className="object-contain p-3" />
            ) : <ImageOff size={30} className="text-stone-400" aria-hidden="true" />}
          </div>

          <div className="min-w-0 space-y-4">
            <h3 className="break-words font-display text-lg font-semibold text-[#0f1f3d]">
              {currentProduct.name}
            </h3>

            {/* Chọn phiên bản */}
            <label className="block text-sm font-medium text-stone-700">
              Phiên bản
              <select value={selected?.id ?? ''} disabled={busy || !selected}
                className="mt-1.5 block w-full rounded-lg border border-[#e8dfce] bg-[#faf8f3] px-3 py-2.5 text-sm text-[#0f1f3d] transition-colors focus-visible:outline-2 focus-visible:outline-[#9a7b3c] disabled:opacity-50"
                onChange={event => {
                  setVariantId(Number(event.target.value));
                  setQuantity(1);
                  setError('');
                }}>

                {!selected && <option value="">Không có phiên bản còn hàng</option>}

                {variants.map(variant => (
                  <option key={variant.id} value={variant.id} disabled={!isAvailable(variant)}>
                    {variant.attributes.map(attribute => attribute.value).join(' · ') || variant.sku}
                    {!isAvailable(variant) ? ' — Hết hàng' : ''}
                  </option>
                ))}
              </select>
            </label>

            {/* Số lượng */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-medium text-stone-700">Số lượng</span>

              <div className="flex items-center overflow-hidden rounded-lg border border-[#e8dfce] bg-[#faf8f3]">
                <button type="button" aria-label="Giảm số lượng" disabled={busy || selectedQuantity <= 1}
                  onClick={() => setQuantity(selectedQuantity - 1)}
                  className="grid size-10 place-items-center text-[#0f1f3d] transition-colors hover:bg-[#e8dfce] disabled:cursor-not-allowed disabled:opacity-35">
                  <Minus size={16} aria-hidden="true" />
                </button>

                <output className="min-w-9 text-center text-sm font-medium tabular-nums text-[#0f1f3d]">
                  {selectedQuantity}
                </output>

                <button type="button" aria-label="Tăng số lượng" disabled={busy || selectedQuantity >= stock}
                  onClick={() => setQuantity(selectedQuantity + 1)}
                  className="grid size-10 place-items-center text-[#0f1f3d] transition-colors hover:bg-[#e8dfce] disabled:cursor-not-allowed disabled:opacity-35">
                  <Plus size={16} aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Thông báo thay đổi số lượng giỏ hàng */}
            {existingItem && existingItem.quantity !== selectedQuantity && (
              <p className="rounded-lg border border-[#e3bd70]/50 bg-[#f5f1e8] p-2.5 text-xs leading-relaxed text-[#80632e]">
                Khi tiếp tục, số lượng phiên bản này trong giỏ sẽ đổi từ {existingItem.quantity} thành {selectedQuantity}.
              </p>
            )}

            {/* Tổng tiền */}
            <p className="flex flex-wrap items-center justify-between gap-2 border-t border-[#e8dfce] pt-3 text-sm text-stone-600">
              Tạm tính
              <strong className="text-xl font-semibold tabular-nums text-[#0f1f3d]">
                {selected ? formatVND(unitPrice * selectedQuantity) : '—'}
              </strong>
            </p>

            {/* Thông báo lỗi */}
            {error && (
              <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-2.5 text-xs leading-relaxed text-red-700">
                {error}
              </p>
            )}

            {/* Thanh toán */}
            <button type="submit" disabled={checkoutDisabled} className={`${checkoutClass} w-full`}>
              {busy ? 'Đang chuyển…' : 'Tiếp tục thanh toán'}
            </button>
          </div>
        </form>
      )}
    </dialog>
  );
}
