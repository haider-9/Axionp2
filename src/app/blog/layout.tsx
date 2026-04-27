import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'LED Lighting Blog Pakistan | Tips by Axion Lights',
  description: 'Read expert tips, buying guides, and lighting ideas from Axion Lights. Stay updated with the latest LED lighting trends and solutions in Pakistan.',
};

export default function BlogLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
