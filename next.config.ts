import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Target modern browsers only — removes unnecessary polyfills (~14KB saved)
  // All features polyfilled (Array.at, Object.fromEntries, etc.) are Baseline/widely supported
  experimental: {
    browsersListQueries: ['chrome >= 80', 'firefox >= 80', 'safari >= 14', 'edge >= 80'],
  },
  images: {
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
