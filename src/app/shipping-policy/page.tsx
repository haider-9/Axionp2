import { getSiteUrl } from '@/lib/sitemap';
import { PolicyPage, type PolicySection } from '@/features/support/SupportPage';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Shipping Policy | Delivery Across Pakistan | Axion Lights',
  description:
    'Learn about Axion Lights shipping: delivery areas, dispatch times, charges and order tracking for LED lighting orders across Pakistan.',
  keywords:
    'Axion Lights shipping policy, LED lights delivery Pakistan, shipping charges, order tracking, nationwide delivery lights',
  alternates: { canonical: '/shipping-policy' },
  openGraph: {
    title: 'Shipping Policy | Axion Lights Pakistan',
    description: 'Delivery times, charges and tracking for your lighting order.',
    type: 'website',
    url: `${getSiteUrl()}/shipping-policy`,
    siteName: 'Axion Lights Pakistan',
    images: [{ url: '/Logo.png', width: 1200, height: 630, alt: 'Axion Lights Shipping Policy' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Shipping Policy | Axion Lights Pakistan',
    description: 'Delivery times, charges and tracking for your lighting order.',
    images: ['/Logo.png'],
  },
};

export default function ShippingPolicyPage() {
  const contactNumber = process.env.NEXT_PUBLIC_CONTACT_BULK_ORDER || '';
  const phoneDigits = contactNumber.replace(/\D/g, '');
  const phoneHref = phoneDigits.startsWith('0') ? phoneDigits : `+${phoneDigits}`;
  const sections: PolicySection[] = [
    {
      id: 'shipping',
      title: 'Shipping',
      content: (
        <>
          <p>
            Any product you purchase from Axion through any platform, including website, Facebook,
            and Instagram, will come with free shipping. We offer shipping services throughout
            Pakistan and you are automatically eligible for free shipping upon ordering any
            product(s).
          </p>
        </>
      ),
    },
    {
      id: 'returns',
      title: 'Return policy',
      content: (
        <>
          <p>
            If any product arrives to you damaged or discolored, you can file for return. Do note
            that the return filing should be immediate upon receiving the parcel. The company will
            look into the matter and facilitate accordingly. We are open to any returns if the
            product you receive does not satisfy its description.
          </p>
          <p>Do note the following when ordering:</p>
          <ol>
            <li>
              The color of the item may vary slightly because of various factors including your
              screen colors and monitor brightness.
            </li>
            <li>We request you to allow for slight deviation in measurement data.</li>
          </ol>
        </>
      ),
    },
    {
      id: 'support',
      title: 'Support',
      content: (
        <>
          <p>
            If you have any query regarding your orders or you are having trouble dealing with a
            parcel/shipment, you can contact us at{' '}
            {phoneDigits ? (
              <a href={`tel:${phoneHref}`}>{contactNumber}</a>
            ) : (
              <a href="/contact">our contact page</a>
            )}
            .
          </p>
        </>
      ),
    },
  ];

  return (
    <PolicyPage
      title="Shipping & Return Policy"
      description="Our shipping coverage in Pakistan, free delivery, and returns"
      sections={sections}
    />
  );
}
