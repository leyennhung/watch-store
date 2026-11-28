'use client';

import {
  useQuery,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';

import { cartService } from '../services/cart.service';

import type {
  CartResponse,
  AddCartItemRequest,
  UpdateCartItemRequest,
} from '../types/cart.type';

import { getAuthUser } from '@/lib/auth/user-storage';
import { authSession } from '@/lib/auth/auth-session';

const EMPTY_CART: CartResponse = {
  id: null,
  items: [],
  totalItems: 0,
  totalQuantity: 0,
  subtotal: 0,
};

type CartMutationVariables<T> = {
  payload: T;
  sessionVersion: number;
};

export const cartKeys = {
  all: ['cart'] as const,

  detail: (userId: string | null) =>
    [...cartKeys.all, userId] as const,
};

export function useCart(userId: string | null) {
  const queryClient = useQueryClient();

  const queryKey = cartKeys.detail(userId);

  // Kiểm tra phiên xác thực hiện tại
  const isCurrentSession = (sessionVersion: number): boolean => {
    return (
      Boolean(userId) &&
      authSession.isCurrent(sessionVersion) &&
      getAuthUser()?.userId === userId
    );
  };

  // Kiểm tra trước khi thực hiện nghiệp vụ
  const requireUser = (
    sessionVersion = authSession.getVersion(),
  ): void => {
    if (!isCurrentSession(sessionVersion)) {
      throw new Error(
        'Phiên đăng nhập không còn hợp lệ. Vui lòng đăng nhập lại.',
      );
    }
  };

  // Lấy giỏ hàng
  const cartQuery = useQuery({
    queryKey,

    queryFn: async () => {
      const sessionVersion = authSession.getVersion();

      requireUser(sessionVersion);

      const data = await cartService.getCart();

      requireUser(sessionVersion);

      return data;
    },

    enabled:
      Boolean(userId) &&
      !authSession.isLoggingOut(),

    staleTime: 30_000,
    retry: false,
  });

  // Đồng bộ cache sau mutation
  const updateCartCache = async (
    data: CartResponse,
    variables: { sessionVersion: number },
  ) => {
    const { sessionVersion } = variables;

    // Không sử dụng response của phiên cũ
    if (!isCurrentSession(sessionVersion)) {
      return;
    }

    await queryClient.cancelQueries({
      queryKey,
      exact: true,
    });

    // Kiểm tra lại sau thao tác bất đồng bộ
    if (!isCurrentSession(sessionVersion)) {
      return;
    }

    queryClient.setQueryData<CartResponse>(
      queryKey,
      data,
    );
  };

  // Thêm sản phẩm
  const addMutation = useMutation({
    mutationKey: [...queryKey, 'add'],

    scope: {
      id: `cart-${userId}`,
    },

    retry: false,

    mutationFn: async ({
      payload,
      sessionVersion,
    }: CartMutationVariables<AddCartItemRequest>) => {
      requireUser(sessionVersion);

      const data = await cartService.addItem(payload);

      requireUser(sessionVersion);

      return data;
    },

    onSuccess: updateCartCache,
  });

  // Cập nhật số lượng
  const updateMutation = useMutation({
    mutationKey: [...queryKey, 'update'],

    scope: {
      id: `cart-${userId}`,
    },

    retry: false,

    mutationFn: async ({
      payload,
      sessionVersion,
    }: CartMutationVariables<{
      itemId: number;
      payload: UpdateCartItemRequest;
    }>) => {
      requireUser(sessionVersion);

      const data = await cartService.updateItem(
        payload.itemId,
        payload.payload,
      );

      requireUser(sessionVersion);

      return data;
    },

    onSuccess: updateCartCache,
  });

  // Xóa một sản phẩm
  const removeMutation = useMutation({
    mutationKey: [...queryKey, 'remove'],

    scope: {
      id: `cart-${userId}`,
    },

    retry: false,

    mutationFn: async ({
      payload: itemId,
      sessionVersion,
    }: CartMutationVariables<number>) => {
      requireUser(sessionVersion);

      const data = await cartService.removeItem(itemId);

      requireUser(sessionVersion);

      return data;
    },

    onSuccess: updateCartCache,
  });

  // Xóa toàn bộ giỏ hàng
  const clearMutation = useMutation({
    mutationKey: [...queryKey, 'clear'],

    scope: {
      id: `cart-${userId}`,
    },

    retry: false,

    mutationFn: async ({
      sessionVersion,
    }: CartMutationVariables<undefined>) => {
      requireUser(sessionVersion);

      const data = await cartService.clearCart();

      requireUser(sessionVersion);

      return data;
    },

    onSuccess: updateCartCache,
  });

  const cart =
    userId && !authSession.isLoggingOut()
      ? cartQuery.data ?? EMPTY_CART
      : EMPTY_CART;

  const isUpdating =
    addMutation.isPending ||
    updateMutation.isPending ||
    removeMutation.isPending ||
    clearMutation.isPending;

  const mutationError =
    addMutation.error ??
    updateMutation.error ??
    removeMutation.error ??
    clearMutation.error;

  const resetMutationErrors = () => {
    addMutation.reset();
    updateMutation.reset();
    removeMutation.reset();
    clearMutation.reset();
  };

  const addItem = async (
    variantId: number,
    quantity = 1,
  ) => {
    const sessionVersion = authSession.getVersion();

    requireUser(sessionVersion);
    resetMutationErrors();

    return addMutation.mutateAsync({
      payload: {
        variantId,
        quantity,
      },
      sessionVersion,
    });
  };

  const updateItem = async (
    itemId: number,
    quantity: number,
  ) => {
    const sessionVersion = authSession.getVersion();

    requireUser(sessionVersion);
    resetMutationErrors();

    return updateMutation.mutateAsync({
      payload: {
        itemId,
        payload: { quantity },
      },
      sessionVersion,
    });
  };

  const removeItem = async (itemId: number) => {
    const sessionVersion = authSession.getVersion();

    requireUser(sessionVersion);
    resetMutationErrors();

    return removeMutation.mutateAsync({
      payload: itemId,
      sessionVersion,
    });
  };

  const clearCart = async () => {
    const sessionVersion = authSession.getVersion();

    requireUser(sessionVersion);
    resetMutationErrors();

    return clearMutation.mutateAsync({
      payload: undefined,
      sessionVersion,
    });
  };

  const inCart = (variantId: number) =>
    cart.items.some(
      (item) => item.variantId === variantId,
    );

  return {
    cart,

    items: cart.items,
    cartCount: cart.totalQuantity,
    totalItems: cart.totalItems,
    subtotal: cart.subtotal,

    isLoading:
      Boolean(userId) && cartQuery.isLoading,

    isFetching: cartQuery.isFetching,
    isError: cartQuery.isError,
    error: cartQuery.error,

    isUpdating,
    mutationError,

    isAdding: addMutation.isPending,
    isRemoving: removeMutation.isPending,
    isClearing: clearMutation.isPending,

    addItem,
    updateItem,
    removeItem,
    clearCart,
    inCart,

    refetch: cartQuery.refetch,
    resetMutationErrors,
  };
}