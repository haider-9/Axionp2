import { PolicyPage, type PolicySection } from '@/features/support/SupportPage';
import { pageMetadata } from '@/lib/pageMetadata';

export const metadata = pageMetadata({
  path: '/shipping-policy',
  title: 'Shipping & Returns in Pakistan | Axion Lights',
  description: 'Find out how free shipping works across Pakistan, when to report damaged or incorrect items and how to contact Axion Lights about a return.',
});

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
