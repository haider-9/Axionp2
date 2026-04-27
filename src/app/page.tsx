// Landing page components
import BulkOrder from '@/components/BulkOrders';
import ClientsMarquee from '@/components/ClientsMarquee';
import SaleDialog from '@/components/SaleDialog';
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
  title: 'Axion Lights Pakistan | Premium LED Lighting Solutions',
  description: 'Discover premium LED lighting solutions in Pakistan with Axion Lights. Explore indoor, outdoor, and architectural lighting designed for homes and projects.',
};

export default function App() {
  return (
    <>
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
