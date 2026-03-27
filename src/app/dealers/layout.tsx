import type { Metadata } from 'next';

export const metadata: Metadata = {
  alternates: { canonical: '/dealers' },
};

export default function DealersLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
