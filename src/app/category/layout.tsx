import { getSiteUrl } from '@/lib/sitemap';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Lighting Categories | Indoor, Outdoor & Solar | Axion',
  description: 'Shop by category: indoor, outdoor, solar, office, fancy lights, pool and fountain lighting, and aluminium silicon profiles from Axion Lights Pakistan.',
  keywords: 'lighting categories Pakistan, indoor lighting, outdoor lighting, solar lighting, office lighting, fancy lights, swimming pool lights, silicon profile light',
  alternates: { canonical: '/category' },
  openGraph: {
    title: 'Shop Lighting by Category | Axion Lights',
    description: 'Indoor, outdoor, solar, office, decorative and pool lighting in one place.',
    type: 'website',
    url: `${getSiteUrl()}/category`,
    siteName: 'Axion Lights Pakistan',
    images: [{ url: '/Logo.png', width: 1200, height: 630, alt: 'Axion Lights Categories' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Shop Lighting by Category | Axion Lights',
    description: 'Indoor, outdoor, solar, office, decorative and pool lighting in one place.',
    images: ['/Logo.png'],
  },
};

export default function CategoryLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
