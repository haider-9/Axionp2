'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { SessionProvider } from 'next-auth/react';
import { Toaster } from 'sonner';
import { ActiveSalesProvider } from '@/contexts/ActiveSalesContext';
import { AuthProvider } from '@/contexts/AuthContext';
import { CartProvider } from '@/contexts/CartContext';
import { WishlistProvider } from '@/contexts/WishlistContext';

export function Providers({ children }: { children: React.ReactNode }) {
  const dashboard = usePathname() === '/dashboard';
  useEffect(() => {
    if (dashboard) return;
    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
    let disposed = false;
    let instance: { destroy: () => void } | undefined;

    const update = async () => {
      if (motionPreference.matches) {
        instance?.destroy();
        instance = undefined;
        return;
      }

      const { default: Lenis } = await import('lenis');
      if (disposed || instance || motionPreference.matches) return;
      instance = new Lenis({
        autoRaf: true,
        anchors: true,
        allowNestedScroll: true,
        stopInertiaOnNavigate: true,
        virtualScroll: () => !document.body.hasAttribute('data-scroll-locked'),
      });
    };

    const sync = () => { void update().catch((error) => console.error('Could not load smooth scrolling:', error)); };
    sync();
    motionPreference.addEventListener('change', sync);
    return () => {
      disposed = true;
      motionPreference.removeEventListener('change', sync);
      instance?.destroy();
    };
  }, [dashboard]);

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
