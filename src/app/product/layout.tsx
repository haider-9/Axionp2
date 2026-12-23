import { getSiteUrl } from '@/lib/sitemap';
import type { Metadata } from 'next';

// Fallback metadata for /product — individual slugs override this via generateMetadata
export const metadata: Metadata = {
  title: 'Lighting Product Details | Axion Lights Pakistan',
  description: 'View specifications, sizes, colour temperatures and prices for Axion LED lighting products. Order online with delivery across Pakistan.',
  keywords: 'LED light specifications, Axion product details, buy lights Pakistan, LED light price Pakistan',
  openGraph: {
    title: 'Axion Lights Product Details',
    description: 'Specs, sizes and pricing for Axion LED lighting.',
    type: 'website',
    url: `${getSiteUrl()}/product`,
    siteName: 'Axion Lights Pakistan',
    images: [{ url: '/Logo.png', width: 1200, height: 630, alt: 'Axion Lights Product' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Axion Lights Product Details',
    description: 'Specs, sizes and pricing for Axion LED lighting.',
    images: ['/Logo.png'],
  },
};

export default function ProductLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
