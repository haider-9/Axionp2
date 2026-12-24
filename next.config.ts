import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  async redirects() {
    return [
      { source: '/product', destination: '/products', permanent: true },
      { source: '/return-policy', destination: '/shipping-policy', permanent: true },
    ];
  },
  async headers() {
    // Prevent preview *.vercel.app deployments from being indexed.
    // Production (including the primary vercel.app deployment) stays indexable.
    if (process.env.VERCEL_ENV === 'production') return [];
    return [{
      source: '/:path*',
      has: [{ type: 'host', value: '.*\\.vercel\\.app' }],
      headers: [{ key: 'X-Robots-Tag', value: 'noindex' }],
    }];
  },
  images: {
    qualities: [75, 85],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
        pathname: '/**',
      },
      {
        protocol: 'http',
        hostname: '**',
        pathname: '/**',
      },
    ],
  },
};

export default nextConfig;
