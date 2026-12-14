import { getSiteUrl } from '@/lib/sitemap';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Dealers & Distributors | Wholesale LED Lights | Axion',
  description: 'Partner with Axion Lights as a dealer or distributor in Pakistan. Get wholesale LED lighting, bulk pricing and reliable supply for your business.',
  keywords: 'LED lights dealer Pakistan, lighting distributor Pakistan, wholesale LED lights, bulk LED lights supplier, become a dealer Axion, lighting wholesale Islamabad',
  alternates: { canonical: '/dealers' },
  openGraph: {
    title: 'Become an Axion Lights Dealer | Wholesale LED',
    description: 'Wholesale and bulk lighting supply for dealers and distributors across Pakistan.',
    type: 'website',
    url: `${getSiteUrl()}/dealers`,
    siteName: 'Axion Lights Pakistan',
    images: [{ url: '/Logo.png', width: 1200, height: 630, alt: 'Axion Lights Dealers' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Become an Axion Lights Dealer | Wholesale LED',
    description: 'Wholesale and bulk lighting supply for dealers and distributors across Pakistan.',
    images: ['/Logo.png'],
  },
};

export default function DealersLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
