import type { Metadata } from 'next';
import WarrantyLookupView from '@/features/warranty/components/WarrantyLookupView';

export const metadata: Metadata = {
  title: 'Tra cứu bảo hành | WINNIEE',
  description: 'Kiểm tra thời hạn bảo hành đồng hồ bằng số serial.',
};

type Props = {
  searchParams: Promise<{
    serialNumber?: string | string[];
  }>;
};

export default async function WarrantyPage({ searchParams }: Props) {
  const params = await searchParams;

  // Chỉ nhận một serial hợp lệ từ đường dẫn.
  const rawSerial = typeof params.serialNumber === 'string'
    ? params.serialNumber.trim()
    : '';

  const serial = rawSerial.length <= 100 &&
    !/[\x00-\x1f\x7f-\x9f]/.test(rawSerial) ? rawSerial : '';

  return <WarrantyLookupView key={serial} initialSerial={serial} />;
}