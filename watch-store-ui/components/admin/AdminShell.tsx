'use client';
import { useState, type ReactNode } from 'react';
import AdminSidebar from './AdminSidebar';
import AdminTopbar from './AdminTopbar';

export default function AdminShell({ children }: { children: ReactNode }) {
    const [open, setOpen] = useState(false);
    return (
        <div className="flex min-h-screen bg-[#faf7f0]">
            <AdminSidebar open={open} onClose={() => setOpen(false)} />
            <div className="flex min-w-0 flex-1 flex-col">
                <AdminTopbar onMenu={() => setOpen(true)} />
                <main className="flex-1 p-4 md:p-8">{children}</main>
            </div>
        </div>
    );
}