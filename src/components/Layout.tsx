'use client';

import { ReactNode } from 'react';
import { usePathname } from 'next/navigation';

import Footer from './Footer';
import Header from './Header';
import { motion } from 'framer-motion';
interface LayoutProps {
  children: ReactNode;
}

const Layout = ({ children }: LayoutProps) => {
  const pathname = usePathname();

  const isAdminWorkspace = pathname === '/dashboard' || pathname?.startsWith('/admin/')
    || pathname === '/category/new' || pathname === '/projects/new' || /^\/projects\/[^/]+\/edit$/.test(pathname ?? '');

  // Hide padding on home page — fallback to '/' to avoid SSR null mismatch on Vercel
  const hidePadding = (pathname ?? '/') === '/' || isAdminWorkspace;

  return (
    <div className={`relative flex min-h-dvh w-full flex-col ${hidePadding ? '' : 'lg:px-12'}`}>
      {/* Conditionally render Header */}
      {!isAdminWorkspace && <Header />}
      <motion.div
        initial={false}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        className="flex w-full flex-1 flex-col"
      >
        <main className="relative w-full flex-1 overflow-x-hidden">{children}</main>
      </motion.div>
      {!isAdminWorkspace && <Footer />}
    </div>
  );
};

export default Layout;
