import type { Metadata } from 'next';
import { Poppins } from 'next/font/google';
import { GoogleAnalytics } from '@next/third-parties/google';
import Script from 'next/script';

import Layout from '@/components/Layout';
import { Providers } from './providers';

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
  metadataBase: new URL('https://axionlights.com'),
  alternates: {
    canonical: '/',
  },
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
    url: 'https://axionlights.com',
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
    url: 'https://axionlights.com',
    logo: 'https://axionlights.com/Logo.png',
    description: 'Premium indoor and outdoor lighting solutions. Modern, trustworthy, and luxurious designs with a warm touch.',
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

  return (
    <html lang="en">
      <head>
        {/* Preload hero images so browser fetches them immediately on HTML parse */}
        <link
          rel="preload"
          as="image"
          href="/_next/image?url=%2Fdesktop%20hero%20section%20new.webp&w=1920&q=85"
          media="(min-width: 640px)"
          // @ts-expect-error fetchpriority is valid HTML but not in React types yet
          fetchpriority="high"
        />
        <link
          rel="preload"
          as="image"
          href="/_next/image?url=%2Fmobile%20hero.webp&w=828&q=85"
          media="(max-width: 639px)"
          // @ts-expect-error fetchpriority is valid HTML but not in React types yet
          fetchpriority="high"
        />
      </head>
      <body className={`${poppins.variable} font-poppins`}>
        {/* Meta Pixel */}
        <Script id="meta-pixel" strategy="afterInteractive">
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
          <img
            height="1"
            width="1"
            style={{ display: 'none' }}
            src="https://www.facebook.com/tr?id=1622734469498699&ev=PageView&noscript=1"
            alt=""
          />
        </noscript>
        {/* Organization Schema */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
        />
        
        <Providers>
          <Layout>{children}</Layout>
        </Providers>
        <FloatingIcon />
        {process.env.NEXT_PUBLIC_GA_ID && (
          <GoogleAnalytics gaId={process.env.NEXT_PUBLIC_GA_ID} />
        )}
      </body>
    </html>
  );
}
