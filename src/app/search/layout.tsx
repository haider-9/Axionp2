import { getSiteUrl } from '@/lib/sitemap';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Search Lighting Products | Axion Lights Pakistan',
  description: 'Search Axion\'s full range of LED lights, profiles, solar lights and decorative lighting by name, category or use.',
  keywords: 'search LED lights, find lighting products, Axion Lights search',
  alternates: { canonical: '/search' },
  robots: { index: false, follow: true },
  openGraph: {
    title: 'Search Axion Lights',
    description: 'Find the right LED lighting for your space.',
    type: 'website',
    url: `${getSiteUrl()}/search`,
    siteName: 'Axion Lights Pakistan',
    images: [{ url: '/Logo.png', width: 1200, height: 630, alt: 'Search Axion Lights' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Search Axion Lights',
    description: 'Find the right LED lighting for your space.',
    images: ['/Logo.png'],
  },
};

export default function SearchLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
