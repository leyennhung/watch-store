import StockReceiptForm from '@/features/inventory/components/StockReceiptForm';

export default async function NewReceiptPage({ searchParams }: {
  searchParams: Promise<{ productId?: string | string[] }>;
}) {
  const { productId } = await searchParams;
  const id = typeof productId === 'string' && /^\d+$/.test(productId) ? Number(productId) : 0;
  return <StockReceiptForm initialProductId={Number.isSafeInteger(id) ? id : 0} />;
}
