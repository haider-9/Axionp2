import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Buy LED Lights Online in Pakistan | Axion Lights Shop',
  description: 'Browse LED strip lights, aluminium profiles, neon flex, solar bollards and fiber optic kits. Indoor, outdoor and office lighting at the best prices in Pakistan.',
};

export default function ProductsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
