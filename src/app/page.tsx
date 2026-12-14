import { getSiteUrl } from '@/lib/sitemap';
// Landing page components
import BulkOrder from '@/components/BulkOrders';
import ClientsMarquee from '@/components/ClientsMarquee';
import SalePopup from '@/components/SalePopup';
import {
  BlogSection,
  CollectionSection as Collections,
  ExploreSection,
  FeaturedProducts as Featured,
  HeroSection,
  HowItWorksSection,
  NewsletterSection,
  OnSale as SaleSection,
  TestimonialsSection,
} from '@/features/landing-page';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  alternates: { canonical: '/' },
  title: 'Axion Lights Pakistan | LED Lights for Home & Projects',
  description:
    'Shop premium LED lights in Pakistan: strip lights, fiber optic star ceilings, solar, outdoor and architectural lighting. Fast delivery across Pakistan.',
  keywords:
    'LED lights Pakistan, Axion Lights, lighting solutions Pakistan, indoor lighting Pakistan, outdoor lights Pakistan, LED strip lights Pakistan, fiber optic star ceiling Pakistan, solar lights Pakistan, buy LED lights online Pakistan',
  openGraph: {
    title: 'Axion Lights Pakistan | Premium LED Lighting',
    description:
      'Indoor, outdoor, solar and architectural LED lighting for modern homes, offices and projects across Pakistan.',
    type: 'website',
    locale: 'en_US',
    url: getSiteUrl(),
    siteName: 'Axion Lights Pakistan',
    images: [
      {
        url: '/Logo.png',
        width: 1200,
        height: 630,
        alt: 'Axion Lights Pakistan',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Axion Lights Pakistan | Premium LED Lighting',
    description:
      'Indoor, outdoor, solar and architectural LED lighting for modern homes, offices and projects across Pakistan.',
    images: ['/Logo.png'],
  },
  icons: {
    icon: '/Logo.png',
    shortcut: '/Logo.png',
    apple: '/Logo.png',
  },
};

export default function App() {
  return (
    <>
      <SalePopup />
      <HeroSection />
      <div className="max-w-[85rem] mx-auto px-4 sm:px-6">
        <ExploreSection />
        <Collections />
      </div>
      <Featured />
      <SaleSection />
      <TestimonialsSection />
      <ClientsMarquee />
      <HowItWorksSection />
      <div className="max-w-[85rem] mx-auto px-4 sm:px-6">
        <BulkOrder />
      </div>
      <BlogSection />
      {/* <TeamSection /> */}
      <div className="max-w-[85rem] mx-auto px-4 sm:px-6">
        <NewsletterSection />
        {/* <SaleDialog /> */}
      </div>
    </>
  );
}
