'use client';

import type { ReactNode } from 'react';
import { Playfair_Display, Montserrat } from 'next/font/google';
import { usePathname } from 'next/navigation';
import StoreProvider from '@/components/StoreProvider';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import './globals.css';

const display = Playfair_Display({ subsets: ['latin', 'vietnamese'], variable: '--font-playfair' });
const sans = Montserrat({ subsets: ['latin', 'vietnamese'], variable: '--font-montserrat' });

export default function RootLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  // Danh sách các trang KHÔNG muốn hiện Header/Footer chung (Ví dụ: login, register)
  const isAuthPage = pathname === '/login' || pathname === '/register';

  return (
    <html lang="vi" className={`${display.variable} ${sans.variable}`}>
      <body className="bg-[#fbf8f2] font-sans text-stone-800 antialiased min-h-screen flex flex-col">
        <StoreProvider>
          {/* Chỉ hiển thị Header nếu không phải trang Auth */}
          {!isAuthPage && <Header />}

          <div className="flex-1">{children}</div>

          {/* Chỉ hiển thị Footer nếu không phải trang Auth */}
          {!isAuthPage && <Footer />}
        </StoreProvider>
      </body>
    </html>
  );
}