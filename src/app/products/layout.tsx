import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'LED Lighting Products in Pakistan | Axion Lights Store',
  description: 'Browse high-quality LED lighting products in Pakistan at Axion Lights. Find indoor, outdoor, decorative, and architectural lights for every space.',
};

export default function ProductsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
