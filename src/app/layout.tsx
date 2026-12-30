import { serializeJsonLd } from '@/lib/serializeJsonLd';
import type { Metadata, Viewport } from 'next';
import { getSiteUrl } from '@/lib/sitemap';
import { BRAND_BLUE } from '@/lib/brandColors';
import { Poppins } from 'next/font/google';
import { GoogleAnalytics } from '@next/third-parties/google';
import Script from 'next/script';

import Layout from '@/components/Layout';
import Footer from '@/components/Footer';
import { Providers } from './providers';

import 'lenis/dist/lenis.css';
import './globals.css';
import FloatingIcon from '@/components/FloatingIcon';
const poppins = Poppins({
  variable: '--font-poppins',
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
  preload: true,
  fallback: ['system-ui', 'arial'],
  adjustFontFallback: true,
});

export const viewport: Viewport = {
  themeColor: BRAND_BLUE,
};

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: 'Axion Lights Pakistan | LED Lights for Home & Projects',
    template: '%s | Axion Lights Pakistan',
  },
  description:
    'Premium indoor and outdoor lighting solutions in Pakistan. Modern, trustworthy, and luxurious designs with a warm touch.',
  applicationName: 'Axion Lights',
  manifest: '/manifest.webmanifest',
  openGraph: {
    title: 'Axion Lights Pakistan | LED Lights for Home & Projects',
    description:
      'Premium indoor and outdoor lighting solutions in Pakistan. Modern, trustworthy, and luxurious designs with a warm touch.',
    type: 'website',
    locale: 'en_US',
    url: getSiteUrl(),
    siteName: 'Axion Lights Pakistan',
    images: [
      {
        url: '/Logo.png',
        width: 543,
        height: 543,
        alt: 'Axion Lights Pakistan',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Axion Lights Pakistan | LED Lights for Home & Projects',
    description: 'Premium indoor and outdoor lighting solutions in Pakistan.',
    images: ['/Logo.png'],
  },
  icons: {
    icon: '/Logo.png',
    shortcut: '/Logo.png',
    apple: '/Logo.png',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Organization Schema for company-wide SEO
  const organizationSchema = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${getSiteUrl()}#organization`,
    name: 'Axion Lights',
    url: getSiteUrl(),
    logo: `${getSiteUrl()}/Logo.png`,
    description:
      'Premium indoor and outdoor lighting solutions. Modern, trustworthy, and luxurious designs with a warm touch.',
    contactPoint: {
      '@type': 'ContactPoint',
      telephone: '+92-317-4411140',
      contactType: 'Customer Service',
      areaServed: 'PK',
      availableLanguage: ['English', 'Urdu'],
    },
    sameAs: ['https://www.instagram.com/axionlights_'],
    address: {
      '@type': 'PostalAddress',
      addressCountry: 'PK',
    },
  };

  const trackingEnabled = process.env.NODE_ENV === 'production'
    && process.env.VERCEL_ENV !== 'preview'
    && process.env.AXION_DISABLE_ANALYTICS !== 'true';

  return (
    <html lang="en">
      <body className={`${poppins.variable} font-poppins`}>
        {trackingEnabled && (
          <>
            <Script id="meta-pixel" strategy="lazyOnload">
              {`
                !function(f,b,e,v,n,t,s)
                {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
                n.callMethod.apply(n,arguments):n.queue.push(arguments)};
                if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
                n.queue=[];t=b.createElement(e);t.async=!0;
                t.src=v;s=b.getElementsByTagName(e)[0];
                s.parentNode.insertBefore(t,s)}(window, document,'script',
                'https://connect.facebook.net/en_US/fbevents.js');
                fbq('init', '1622734469498699');
                fbq('track', 'PageView');
              `}
            </Script>
            <noscript>
              {/* eslint-disable-next-line @next/next/no-img-element -- Tracking beacon for browsers with JavaScript disabled. */}
              <img
                height="1"
                width="1"
                style={{ display: 'none' }}
                src="https://www.facebook.com/tr?id=1622734469498699&ev=PageView&noscript=1"
                alt=""
                aria-hidden="true"
              />
            </noscript>
          </>
        )}
        {/* Organization Schema */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(organizationSchema) }}
        />

        <Providers>
          <Layout footer={<Footer />}>{children}</Layout>
        </Providers>
        <FloatingIcon />
        {trackingEnabled && process.env.NEXT_PUBLIC_GA_ID && <GoogleAnalytics gaId={process.env.NEXT_PUBLIC_GA_ID} />}
      </body>
    </html>
  );
}
