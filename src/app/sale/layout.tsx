import type { Metadata } from 'next';

export const metadata: Metadata = {
  alternates: { canonical: '/sale' },
};

export default function SaleLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
