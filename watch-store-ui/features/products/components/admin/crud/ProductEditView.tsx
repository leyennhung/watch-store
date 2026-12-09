
'use client';

import { useEffect, useState } from 'react';

import { adminProductService } from '@/features/products/services/products/admin-product.service';

import type { AdminProductDetail } from '@/features/products/types/product-admin.type';

import ProductForm from './ProductForm';

type Props = {
  productId: number;
};

type ProductLoadState =
  | { status: 'loading' }
  | { status: 'success'; product: AdminProductDetail }
  | { status: 'error'; message: string };

export default function ProductEditView({ productId }: Props) {
  const [state, setState] = useState<ProductLoadState>({
    status: 'loading',
  });

  useEffect(() => {
    let active = true;

    adminProductService
      .getProductById(productId)
      .then((data) => {
        if (!active) return;

        setState({
          status: 'success',
          product: data,
        });
      })
      .catch((error: unknown) => {
        if (!active) return;

        setState({
          status: 'error',
          message:
            error instanceof Error
              ? error.message
              : 'Không thể tải thông tin sản phẩm.',
        });
      });

    return () => {
      active = false;
    };
  }, [productId]);

  if (state.status === 'loading') {
    return (
      <div className="flex min-h-64 items-center justify-center text-sm text-stone-500">
        Đang tải thông tin sản phẩm...
      </div>
    );
  }

  if (state.status === 'error') {
    return (
      <div
        role="alert"
        className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
      >
        {state.message}
      </div>
    );
  }

  return (
    <ProductForm
      key={productId}
      mode="edit"
      productId={productId}
      initialData={state.product}
    />
  );
}
