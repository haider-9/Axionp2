import { serializeJsonLd } from '@/lib/serializeJsonLd';
import type { Metadata } from 'next';
import { getSiteUrl } from '@/lib/sitemap';
import { Poppins } from 'next/font/google';
import { GoogleAnalytics } from '@next/third-parties/google';
import Script from 'next/script';

import Layout from '@/components/Layout';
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

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: 'Axion Lights',
  description:
    'Premium indoor and outdoor lighting solutions. Modern, trustworthy, and luxurious designs with a warm touch.',
  keywords: 'lighting, indoor lighting, outdoor lighting, premium, modern, luxury, axion',
  openGraph: {
    title: 'Axion Lights',
    description:
      'Premium indoor and outdoor lighting solutions. Modern, trustworthy, and luxurious designs with a warm touch.',
    type: 'website',
    locale: 'en_US',
    url: getSiteUrl(),
    siteName: 'Axion Lights',
    images: [
      {
        url: '/Logo.png',
        width: 1200,
        height: 630,
        alt: 'Axion Lights',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Axion Lights',
    description: 'Premium indoor and outdoor lighting solutions.',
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
    sameAs: [
      // Add your social media URLs here when available
      // 'https://facebook.com/axionlights',
      // 'https://instagram.com/axionlights',
    ],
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
          <Layout>{children}</Layout>
        </Providers>
        <FloatingIcon />
        {trackingEnabled && process.env.NEXT_PUBLIC_GA_ID && <GoogleAnalytics gaId={process.env.NEXT_PUBLIC_GA_ID} />}
      </body>
    </html>
  );
}
