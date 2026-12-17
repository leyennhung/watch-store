'use client';

import Link from 'next/link';
import { useState, useEffect, useRef } from 'react';
import { toast } from 'sonner';

import { useCart } from '@/features/cart/hooks/useCart';
import { useAuthUser } from '@/features/auth/hooks/useAuthUser';

import CartLine from './CartLine';
import CartEmpty from './CartEmpty';
import OrderSummary from './OrderSummary';

const getErrorMessage = (error: unknown, fallback: string) =>
  error instanceof Error ? error.message : fallback;

export default function CartView() {
  const { userId, isCustomer, isLoading: isLoadingAuth } = useAuthUser();

  const {
    cart, items, isLoading, isError, error,
    isUpdating, isClearing, updateItem,
    removeItem, clearCart, refetch,
  } = useCart(isCustomer ? userId : null);

  // Quản lý danh sách sản phẩm được chọn theo tài khoản
  const [selection, setSelection] = useState<{
    userId: string | null;
    itemIds: number[];
  }>({ userId: null, itemIds: [] });

  const selectAllRef = useRef<HTMLInputElement>(null);
  const clearDialogRef = useRef<HTMLDialogElement>(null);

  const selectedItemIds = selection.userId === userId ? selection.itemIds : [];

  // Chỉ tính những sản phẩm được chọn và còn khả dụng
  const selectableItems = items.filter(item => item.purchasable);
  const selectedItems = selectableItems.filter(item => selectedItemIds.includes(item.id));

  const selectedCount = selectedItems.length;
  const selectedQuantity = selectedItems.reduce((total, item) => total + item.quantity, 0);
  const selectedSubtotal = selectedItems.reduce((total, item) => total + item.subtotal, 0);

  const isAllSelected = selectableItems.length > 0 && selectedCount === selectableItems.length;
  const isPartiallySelected = selectedCount > 0 && !isAllSelected;

  // Đồng bộ trạng thái checkbox chọn một phần
  useEffect(() => {
    if (selectAllRef.current) {
      selectAllRef.current.indeterminate = isPartiallySelected;
    }
  }, [isPartiallySelected, isLoading, isLoadingAuth, isError, items.length, isCustomer, userId]);

  // Chọn từng sản phẩm
  const handleSelectItem = (itemId: number, checked: boolean) => {
    if (isUpdating || !items.some(item => item.id === itemId && item.purchasable)) return;

    setSelection(previous => {
      const currentIds = previous.userId === userId ? previous.itemIds : [];

      return {
        userId,
        itemIds: checked
          ? [...new Set([...currentIds, itemId])]
          : currentIds.filter(id => id !== itemId),
      };
    });
  };

  // Chọn tất cả sản phẩm khả dụng
  const handleSelectAll = (checked: boolean) => {
    if (isUpdating) return;

    setSelection({
      userId,
      itemIds: checked ? selectableItems.map(item => item.id) : [],
    });
  };

  // Cập nhật số lượng
  const handleUpdateQuantity = async (itemId: number, quantity: number) => {
    if (!Number.isSafeInteger(quantity) || quantity < 1 || isUpdating) return;

    try {
      await updateItem(itemId, quantity);
    } catch (error) {
      toast.error('Không thể cập nhật số lượng', {
        description: getErrorMessage(error, 'Vui lòng thử lại sau.'),
      });

      void refetch();
    }
  };

  // Xóa một sản phẩm
  const handleRemove = async (itemId: number) => {
    if (isUpdating) return;

    try {
      await removeItem(itemId);

      setSelection(previous =>
        previous.userId === userId
          ? { ...previous, itemIds: previous.itemIds.filter(id => id !== itemId) }
          : previous,
      );

      toast.success('Đã xóa sản phẩm khỏi giỏ hàng');
    } catch (error) {
      toast.error('Không thể xóa sản phẩm', {
        description: getErrorMessage(error, 'Vui lòng thử lại sau.'),
      });

      void refetch();
    }
  };

  // Mở Modal xác nhận
  const handleOpenClearDialog = () => {
    if (isUpdating || items.length === 0) return;
    clearDialogRef.current?.showModal();
  };

  // Đóng Modal xác nhận
  const handleCloseClearDialog = () => {
    if (isClearing) return;
    clearDialogRef.current?.close();
  };

  // Xác nhận xóa toàn bộ giỏ hàng
  const handleClearCart = async () => {
    if (isUpdating || items.length === 0) return;

    try {
      await clearCart();

      setSelection(previous =>
        previous.userId === userId ? { ...previous, itemIds: [] } : previous,
      );

      clearDialogRef.current?.close();
      toast.success('Đã xóa toàn bộ giỏ hàng');
    } catch (error) {
      clearDialogRef.current?.close();

      toast.error('Không thể xóa giỏ hàng', {
        description: getErrorMessage(error, 'Vui lòng thử lại sau.'),
      });

      void refetch();
    }
  };

  return (
    <>
      {/* Breadcrumb */}
      <div className="mx-auto max-w-6xl px-6 pt-6 text-[11px] text-stone-500">
        <Link href="/" className="hover:text-[#9a7b3c]">Trang chủ</Link>
        <span> / Giỏ hàng</span>
      </div>

      {/* Tiêu đề */}
      <div className="mx-auto flex max-w-6xl flex-wrap items-end justify-between gap-3 px-6 pt-4">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="font-display text-4xl text-[#0f1f3d]">Giỏ Hàng Của Bạn</h1>

          {!isLoadingAuth && !isLoading && !isError && items.length > 0 && (
            <span className="rounded bg-amber-100 px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-amber-800">
              {String(cart.totalItems).padStart(2, '0')} sản phẩm
            </span>
          )}
        </div>

        <Link href="/products" className="text-xs text-stone-500 hover:text-[#9a7b3c]">
          ← Tiếp tục mua sắm
        </Link>
      </div>

      {/* Loading */}
      {isLoadingAuth || isLoading ? (
        <div className="mx-auto max-w-6xl px-6 py-24 text-center">
          <div className="mx-auto h-7 w-7 animate-spin rounded-full border-2 border-stone-200 border-t-[#9a7b3c]" />
          <p className="mt-3 text-sm text-stone-400">Đang tải giỏ hàng…</p>
        </div>

      /* Chưa đăng nhập */
      ) : !userId ? (
        <div className="mx-auto my-12 max-w-xl rounded-xl border border-stone-200 bg-white p-12 text-center">
          <h2 className="font-display text-2xl text-[#0f1f3d]">Vui lòng đăng nhập</h2>
          <p className="mt-2 text-sm text-stone-500">Đăng nhập để xem và quản lý giỏ hàng của bạn.</p>

          <Link href="/login?redirect=%2Fcart" className="mt-6 inline-block rounded bg-[#0f1f3d] px-6 py-3 text-xs font-medium text-white">
            Đăng nhập
          </Link>
        </div>

      /* Không phải Customer */
      ) : !isCustomer ? (
        <div className="mx-auto my-12 max-w-xl rounded-xl border border-stone-200 bg-white p-10 text-center">
          <h2 className="font-display text-2xl text-[#0f1f3d]">Không thể sử dụng giỏ hàng</h2>
          <p className="mt-2 text-sm text-stone-500">Chức năng giỏ hàng chỉ dành cho tài khoản khách hàng.</p>

          <Link href="/" className="mt-6 inline-block rounded bg-[#0f1f3d] px-6 py-3 text-xs text-white">
            Về trang chủ
          </Link>
        </div>

      /* Lỗi tải dữ liệu */
      ) : isError ? (
        <div className="mx-auto my-12 max-w-xl rounded-xl border border-red-200 bg-white p-10 text-center">
          <h2 className="font-display text-xl text-[#0f1f3d]">Không thể tải giỏ hàng</h2>
          <p className="mt-2 text-sm text-red-600">{getErrorMessage(error, 'Vui lòng thử lại sau.')}</p>

          <button type="button" onClick={() => void refetch()} className="mt-5 rounded bg-[#0f1f3d] px-5 py-2.5 text-xs text-white">
            Thử lại
          </button>
        </div>

      /* Giỏ hàng rỗng */
      ) : items.length === 0 ? (
        <CartEmpty />

      /* Giỏ hàng có sản phẩm */
      ) : (
        <div className="mx-auto grid max-w-6xl gap-6 px-6 py-8 lg:grid-cols-[1fr_360px]">
          <div className="space-y-4">

            {/* Thanh công cụ */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-stone-200 bg-white px-4 py-4 text-xs">
              <label className="flex cursor-pointer items-center gap-3">
                <input
                  ref={selectAllRef}
                  type="checkbox"
                  checked={isAllSelected}
                  disabled={isUpdating || selectableItems.length === 0}
                  onChange={event => handleSelectAll(event.target.checked)}
                  className="h-4 w-4 cursor-pointer accent-[#9a7b3c] disabled:cursor-not-allowed disabled:opacity-40"
                />
                <span className="font-medium text-[#0f1f3d]">Chọn tất cả ({selectableItems.length})</span>
              </label>

              <span className="text-[11px] text-stone-500">
                Đã chọn {selectedCount}/{cart.totalItems}
              </span>

              <button
                type="button"
                onClick={handleOpenClearDialog}
                disabled={isUpdating}
                className="text-stone-500 transition-colors hover:text-red-600 disabled:opacity-40"
              >
                {isClearing ? 'Đang xóa…' : 'Xóa toàn bộ'}
              </button>
            </div>

            {/* Danh sách sản phẩm */}
            {items.map(item => (
              <CartLine
                key={item.id}
                item={item}
                selected={item.purchasable && selectedItemIds.includes(item.id)}
                disabled={isUpdating}
                onSelect={handleSelectItem}
                onUpdateQuantity={handleUpdateQuantity}
                onRemove={handleRemove}
              />
            ))}

            {/* Lưu ý */}
            {/* <section className="rounded-xl border border-stone-200 bg-[#f3eee3] p-5">
              <h2 className="font-display text-lg text-[#0f1f3d]">Thông tin giỏ hàng</h2>
              <p className="mt-1 text-[11px] leading-relaxed text-stone-600">
                Sản phẩm trong giỏ hàng chưa được giữ tồn kho. Giá bán và số lượng
                khả dụng sẽ được kiểm tra lại khi bạn đặt hàng.
              </p>
            </section> */}
          </div>

          {/* Tóm tắt sản phẩm được chọn */}
          <OrderSummary
            subtotal={selectedSubtotal}
            itemCount={selectedQuantity}
            selectedCount={selectedCount}
            selectedItemIds={selectedItems.map(item => item.id)}
            disabled={isUpdating}
          />
        </div>
      )}

      {/* Modal xác nhận xóa toàn bộ */}
      <dialog
        ref={clearDialogRef}
        aria-labelledby="clear-cart-title"
        aria-describedby="clear-cart-description"
        onCancel={event => {
          if (isClearing) event.preventDefault();
        }}
        onClick={event => {
          if (event.target === event.currentTarget) handleCloseClearDialog();
        }}
        className="fixed inset-0 m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border border-stone-200 bg-white p-0 text-stone-800 shadow-2xl backdrop:bg-black/50 backdrop:backdrop-blur-sm"
      >
        <div className="p-6 sm:p-8">
          {/* Nút đóng */}
          <div className="flex justify-end">
            <button
              type="button"
              onClick={handleCloseClearDialog}
              disabled={isClearing}
              aria-label="Đóng hộp thoại"
              className="text-xl text-stone-400 hover:text-stone-800 disabled:opacity-40"
            >
              ×
            </button>
          </div>

          {/* Icon cảnh báo */}
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-600">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="h-7 w-7" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 10v6M14 10v6" />
            </svg>
          </div>

          {/* Nội dung xác nhận */}
          <div className="mt-5 text-center">
            <h2 id="clear-cart-title" className="font-display text-2xl text-[#0f1f3d]">
              Xóa toàn bộ giỏ hàng?
            </h2>

            <p id="clear-cart-description" className="mt-3 text-xs leading-relaxed text-stone-500">
              Bạn có chắc muốn xóa tất cả {cart.totalItems} loại sản phẩm
              ({cart.totalQuantity} chiếc) khỏi giỏ hàng?
              Hành động này không thể hoàn tác.
            </p>
          </div>

          {/* Nút xác nhận */}
          <div className="mt-7 grid grid-cols-2 gap-3">
            <button
              type="button"
              autoFocus
              onClick={handleCloseClearDialog}
              disabled={isClearing}
              className="rounded-lg border border-stone-300 px-4 py-3 text-xs font-medium text-stone-600 transition-colors hover:bg-stone-100 disabled:opacity-40"
            >
              Hủy bỏ
            </button>

            <button
              type="button"
              onClick={handleClearCart}
              disabled={isUpdating || items.length === 0}
              className="flex items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-3 text-xs font-medium text-white transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isClearing && (
                <span className="h-3 w-3 animate-spin rounded-full border-2 border-white/40 border-t-white" />
              )}
              {isClearing ? 'Đang xóa…' : 'Xác nhận xóa'}
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}