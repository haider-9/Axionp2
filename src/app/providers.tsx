'use client';

import { useEffect } from 'react';
import Lenis from 'lenis';
import { SessionProvider } from 'next-auth/react';
import { Toaster } from 'sonner';
import { ActiveSalesProvider } from '@/contexts/ActiveSalesContext';
import { AuthProvider } from '@/contexts/AuthContext';
import { CartProvider } from '@/contexts/CartContext';
import { WishlistProvider } from '@/contexts/WishlistContext';

export function Providers({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const lenis = new Lenis({
      autoRaf: true,
      anchors: true,
      allowNestedScroll: true,
      stopInertiaOnNavigate: true,
      virtualScroll: () => !document.body.hasAttribute('data-scroll-locked'),
    });

    return () => lenis.destroy();
  }, []);

  return (
    <SessionProvider
      refetchInterval={0}
      refetchOnWindowFocus={false}
    >
      <AuthProvider>
        <CartProvider>
          <WishlistProvider>
            <ActiveSalesProvider>
              {children}
              <Toaster position="top-center" richColors closeButton />
            </ActiveSalesProvider>
          </WishlistProvider>
        </CartProvider>
      </AuthProvider>
    </SessionProvider>
  );
}
