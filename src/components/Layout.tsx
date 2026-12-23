'use client';

import { ReactNode } from 'react';
import { usePathname } from 'next/navigation';

import Footer from './Footer';
import Header from './Header';
interface LayoutProps {
  children: ReactNode;
}

const Layout = ({ children }: LayoutProps) => {
  const pathname = usePathname();

  const isAdminWorkspace = pathname === '/dashboard' || pathname?.startsWith('/admin/')
    || pathname === '/category/new' || pathname === '/projects/new' || /^\/projects\/[^/]+\/edit$/.test(pathname ?? '');

  // Hide padding on full-bleed pages — fallback to '/' to avoid SSR null mismatch on Vercel
  const hidePadding =
    (pathname ?? '/') === '/' ||
    (pathname?.startsWith('/services') ?? false) ||
    isAdminWorkspace;

  return (
    <div className={`site-shell relative flex min-h-dvh w-full flex-col ${hidePadding ? '' : 'lg:px-12'}`}>
      {!isAdminWorkspace && (
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-md focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-slate-900 focus:shadow-lg focus:outline-none focus:ring-2 focus:ring-[var(--color-logo)]"
        >
          Skip to content
        </a>
      )}
      {/* Conditionally render Header */}
      {!isAdminWorkspace && <Header />}
      <div className="flex w-full flex-1 flex-col">
        <main id="main-content" tabIndex={-1} className="relative w-full flex-1 overflow-x-hidden">{children}</main>
      </div>
      {!isAdminWorkspace && <Footer />}
    </div>
  );
};

export default Layout;
