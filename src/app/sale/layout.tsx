import { getSiteUrl } from '@/lib/sitemap';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'LED Lights Sale in Pakistan | Discounts | Axion Lights',
  description: 'Grab discounts on LED strip lights, solar lights, profiles and decorative lighting. Limited-time Axion Lights sale offers with delivery across Pakistan.',
  keywords: 'LED lights sale Pakistan, lighting discount Pakistan, cheap LED strip lights, solar lights offer, lighting deals Pakistan, Axion Lights sale',
  alternates: { canonical: '/sale' },
  openGraph: {
    title: 'Axion Lights Sale | Save on LED Lighting',
    description: 'Limited-time deals on LED, solar and decorative lighting in Pakistan.',
    type: 'website',
    url: `${getSiteUrl()}/sale`,
    siteName: 'Axion Lights Pakistan',
    images: [{ url: '/Logo.png', width: 1200, height: 630, alt: 'Axion Lights Sale' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Axion Lights Sale | Save on LED Lighting',
    description: 'Limited-time deals on LED, solar and decorative lighting in Pakistan.',
    images: ['/Logo.png'],
  },
};

export default function SaleLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
