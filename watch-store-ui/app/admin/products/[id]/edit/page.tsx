import ProductEditView from '@/features/products/components/admin/crud/ProductEditView';
import { notFound } from 'next/navigation';

type Props = {
  params: Promise<{ id: string;}>;
}

export default async function ProductEditPage({ params }: Props) {
  const { id } = await params;
  const productId = Number(id);
  if (!Number.isSafeInteger(productId) || productId <= 0) {
    notFound();
  }
  return (
    <ProductEditView key={productId} productId={productId}/>
  );
}