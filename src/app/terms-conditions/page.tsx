import { getSiteUrl } from '@/lib/sitemap';
import { PolicyPage, type PolicySection } from '@/features/support/SupportPage';
import Link from 'next/link';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Terms & Conditions | Axion Lights Pakistan',
  description:
    'Review the terms and conditions for purchasing, ordering and using the Axion Lights website, including payments, orders and customer responsibilities.',
  keywords: 'Axion Lights terms and conditions, website terms, order terms, purchase conditions',
  alternates: { canonical: '/terms-conditions' },
  openGraph: {
    title: 'Terms & Conditions | Axion Lights',
    description: 'The terms that apply when you shop with Axion Lights.',
    type: 'website',
    url: `${getSiteUrl()}/terms-conditions`,
    siteName: 'Axion Lights Pakistan',
    images: [
      { url: '/Logo.png', width: 1200, height: 630, alt: 'Axion Lights Terms & Conditions' },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Terms & Conditions | Axion Lights',
    description: 'The terms that apply when you shop with Axion Lights.',
    images: ['/Logo.png'],
  },
};

const sections: PolicySection[] = [
  {
    id: 'introduction',
    title: 'Introduction',
    content: (
      <>
        <p>
          This page guides our users/traffic/visitors about our terms and policies. The words “our,”
          “us,” “we,” “website,” “company,” and “site” are referring to <strong>axion</strong>. By
          using this site, you agree to comply with the Terms and Conditions, Privacy Policy, Return
          Policy, and Shipping Policies. These Terms and Conditions are subject to change at any
          time without prior notice.
        </p>
      </>
    ),
  },
  {
    id: 'site-usage',
    title: 'Site usage',
    content: (
      <>
        <p>
          Our website hereby permits its users to purchase any product they like for their personal
          use. We do not promote purchases for third parties or commercial use. If anything goes
          wrong as you purchase for a third party or for commercial purposes, you are solely
          responsible and liable for any outcome. If you breach any of the terms and conditions
          listed here, your access may be revoked and you may be terminated and banned from using
          this site.
        </p>
      </>
    ),
  },
  {
    id: 'products',
    title: 'Products',
    content: (
      <>
        <p>
          The contents given on our site reflect our products—serving as a catalog to showcase what
          we have to offer. Because of digital displays and photography, products may appear
          slightly different. You can log in, log out, and add items to your cart and wishlist any
          time you like.
        </p>
        <p>
          Do note that exploiting any loopholes and misusing any feature of the website is criminal.
          You are advised to avoid abusing any feature or individual on this site. Doing so may
          invoke legal actions.
        </p>
      </>
    ),
  },
  {
    id: 'orders-delivery-pricing',
    title: 'Orders, delivery, and pricing',
    content: (
      <>
        <p>
          <strong>Axion</strong> reserves the right to process orders and deliver them at its
          preference. We hold the right to refuse and cancel any order at any time and shall not be
          held liable. We do our best to process your orders and deliver the goods on time.
        </p>
        <p>
          Users might be asked to provide additional information along with the basic information
          required at the time of the order. This is to assure the security of the order and to
          prevent fraudulent activities.
        </p>
        <p>
          Pricing is subject to change. We reserve the right to modify, increase, or decrease any
          price at any hour of the day without prior notice. For details about returns, please see
          our <Link href="/shipping-policy">Shipping & Return Policy</Link> page.
        </p>
      </>
    ),
  },
  {
    id: 'intellectual-property',
    title: 'Use of intellectual property',
    content: (
      <>
        <p>
          Any intellectual property or trademark falling under <strong>Axion</strong> should not be
          misused, copied, or altered by any means. Such actions may constitute intellectual
          property theft or misuse, and legal actions might be pursued accordingly.
        </p>
      </>
    ),
  },
  {
    id: 'dispute-resolution',
    title: 'Dispute resolution',
    content: (
      <>
        <p>
          It is clarified that <strong>Axion</strong> works hard to assure smooth operations and
          flow of goods. In case of any dispute, you should contact the management. As the company
          reserves rights to orders, deliveries, pricing, payment terms, and goods—and they are
          subject to change at any time—the company cannot be held liable by any means on legal
          forums. Any dispute shall be resolved between management and customers. We assure you that
          the management will cooperate and rectify any problems you may face. However, upon finding
          any fraudulent activity or misuse at the user’s end, the company reserves the right to
          pursue legal actions and court cases.
        </p>
      </>
    ),
  },
  {
    id: 'contact',
    title: 'Contact',
    content: (
      <>
        <p>
          For questions about these Terms & Conditions, please contact us via the details on our{' '}
          <a href="/privacy-policy">Privacy Policy</a> page or the{' '}
          <a href="/shipping-policy">Shipping & Return Policy</a> page.
        </p>
      </>
    ),
  },
];

export default function TermsConditionsPage() {
  return (
    <PolicyPage
      title="Terms & Conditions"
      description="Terms governing the use of Axion and its services"
      sections={sections}
    />
  );
}
