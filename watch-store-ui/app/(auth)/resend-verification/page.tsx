import type { Metadata } from 'next';
import ResendVerificationForm from '@/features/auth/components/ResendVerificationForm';

export const metadata: Metadata = { title: 'Xác minh email — HORLOGE Geneve' };

export default async function ResendVerificationPage({ searchParams }: {
  searchParams: Promise<{ registered?: string }>;
}) {
  const { registered } = await searchParams;
  return <ResendVerificationForm registered={registered === '1'} />;
}
