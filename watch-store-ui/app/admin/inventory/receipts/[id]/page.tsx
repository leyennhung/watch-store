import { notFound } from 'next/navigation';
import { StockReceiptDetail } from '@/features/inventory/components/StockReceiptViews';

export default async function ReceiptDetailPage({ params, searchParams }: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ created?: string | string[] }>;
}) {
  const { id } = await params;
  if (!/^\d+$/.test(id)) notFound();
  const { created } = await searchParams;
  return <StockReceiptDetail id={id} created={created === '1'} />;
}
