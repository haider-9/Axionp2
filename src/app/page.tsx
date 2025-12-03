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
                  <SaleDialog />
        
      </div>
    </>
  );
}
