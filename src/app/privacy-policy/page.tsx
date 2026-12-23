import { getSiteUrl } from '@/lib/sitemap';
import { PolicyPage, type PolicySection } from '@/features/support/SupportPage';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Privacy Policy | Axion Lights Pakistan',
  description:
    'Read how Axion Lights collects, uses and protects your personal information when you shop, order or contact us online.',
  keywords: 'Axion Lights privacy policy, data protection, customer information policy',
  alternates: { canonical: '/privacy-policy' },
  openGraph: {
    title: 'Privacy Policy | Axion Lights',
    description: 'How we collect, use and protect your information.',
    type: 'website',
    url: `${getSiteUrl()}/privacy-policy`,
    siteName: 'Axion Lights Pakistan',
    images: [{ url: '/Logo.png', width: 1200, height: 630, alt: 'Axion Lights Privacy Policy' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Privacy Policy | Axion Lights',
    description: 'How we collect, use and protect your information.',
    images: ['/Logo.png'],
  },
};

const sections: PolicySection[] = [
  {
    id: 'overview',
    title: 'Overview',
    content: (
      <>
        <p>
          This privacy policy is an overview of the information we collect and use about our
          visitors from our site. It is subject to change at any time without prior notice.
        </p>
      </>
    ),
  },
  {
    id: 'personal-information',
    title: 'Personal information',
    content: (
      <>
        <p>
          When you visit the site, we collect some information regarding your device and location.
          The information may also include—but is not limited to—the web activities you perform on
          our site, pages you visit, and products you search. For the most part, this is known as
          the “device information.”
        </p>
      </>
    ),
  },
  {
    id: 'collection-technologies',
    title: 'Our information collection technologies',
    content: (
      <>
        <p>
          Primarily we use three different technologies for the collection of information. These
          include:
        </p>
        <ul>
          <li>
            <strong>Cookies:</strong> These are files placed on your computer and have a unique
            identifier. You can learn more about cookies at{' '}
            <a href="http://www.allaboutcookies.org" target="_blank" rel="noopener noreferrer">
              http://www.allaboutcookies.org
            </a>{' '}
            and how to disable them if required.
          </li>
          <li>
            <strong>Log files:</strong> Another way of tracking users is log files. They help
            determine your IP address and browser along with similar browsing information. Moreover,
            the date and time stamps are also recorded for exit and entry points.
          </li>
          <li>
            <strong>Web beacons and tags:</strong> These are also technologies we use to collect
            your browsing details.
          </li>
        </ul>
        <p>
          Apart from the above, we may also collect information about your activities (e.g., login
          times and details) and data including your name, shipping details, and address for
          maintaining records and delivering orders appropriately. This type of information is
          referred to as “order information.”
        </p>
        <p>
          Collectively, order and device information are referred to as the personal information.
        </p>
      </>
    ),
  },
  {
    id: 'how-we-use-information',
    title: 'How we use your personal information',
    content: (
      <>
        <p>
          The personal information of individuals is used for a number of reasons. Our primary
          purpose for collecting this data is to optimize our services and make this website a
          better place for you. We collect this information to:
        </p>
        <ul>
          <li>Communicate with you</li>
          <li>Deliver your orders</li>
          <li>Avoid any frauds and risks</li>
          <li>Provide better advertisement of our services and products</li>
        </ul>
      </>
    ),
  },
  {
    id: 'sharing-information',
    title: 'Sharing your information',
    content: (
      <>
        <p>
          Axion knows that your privacy matters, so we do our best to protect the data we record. We
          might be required to share information with third-party sources in order to improve our
          website and optimize our services. For instance, Google Analytics is a software which
          helps us analyze the behavior of our users. So, the information from our website is
          processed by Google Analytics, and we get an overview of what pages are underperforming
          and where we need to work and make things better.
        </p>
        <p>
          Moreover, your information might be shared with legal authorities if required and is
          necessary.
        </p>
      </>
    ),
  },
  {
    id: 'do-not-track',
    title: 'Do not track',
    content: (
      <>
        <p>
          Upon the “do not track” signal from your browser, the site’s data collection and usage
          practices are not altered.
        </p>
      </>
    ),
  },
  {
    id: 'your-rights',
    title: 'Your rights',
    content: (
      <>
        <p>
          It is your right to ask for the removal of data if you have any problem or if you are
          feeling insecure. The company will comply with your requirements and may delete the
          information upon request. Moreover, if you have any further queries about the usage of
          data, feel it is being misused, or you are being misguided, you can always contact us and
          we will be here to resolve the matter.
        </p>
      </>
    ),
  },
  {
    id: 'contact',
    title: 'Contact us',
    content: (
      <>
        <p>
          If you have any questions about this Privacy Policy or our data practices, please contact
          us.
        </p>
        <div>
          <p>
            <strong>Email:</strong> admin@axionlights.com
          </p>
        </div>
      </>
    ),
  },
];

export default function PrivacyPolicyPage() {
  return (
    <PolicyPage
      title="Privacy Policy"
      description="Overview of what we collect, how we use it, and your rights"
      sections={sections}
    />
  );
}
