import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  async redirects() {
    return [
      // /products?category=slug&subcategory=sub → /category/slug?subcategory=sub
      {
        source: '/products',
        has: [
          { type: 'query', key: 'category', value: '(?<slug>[^&]+)' },
          { type: 'query', key: 'subcategory', value: '(?<sub>[^&]+)' },
        ],
        destination: '/category/:slug?subcategory=:sub',
        permanent: true,
      },
      // /products?category=slug → /category/slug
      {
        source: '/products',
        has: [{ type: 'query', key: 'category', value: '(?<slug>[^&]+)' }],
        missing: [{ type: 'query', key: 'subcategory' }],
        destination: '/category/:slug',
        permanent: true,
      },
    ];
  },
  images: {
    qualities: [75, 85],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'randomuser.me',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
        port: '',
        pathname: '/ddnzmcued/image/upload/**',
      },
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
        port: '',
        pathname: '/dntncz9no/image/upload/**',
      },
      {
        protocol: 'http',
        hostname: 'localhost',
        port: '3000',
        pathname: '/uploads/**',
      },
      {
        protocol: 'http',
        hostname: 'localhost',
        port: '3000',
        pathname: '/**',
      },
    ],
  },
};

export default nextConfig;
