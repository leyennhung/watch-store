import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import AdminShell from '@/components/admin/AdminShell';
import AdminAccessGuard from '@/components/admin/AdminAccessGuard';

export const metadata: Metadata = { title: 'Quản trị — HORLOGE Geneve', robots: { index: false, follow: false } };

export default function AdminLayout({ children }: { children: ReactNode }) {
    return  <AdminAccessGuard><AdminShell>{children}</AdminShell></AdminAccessGuard>;
}