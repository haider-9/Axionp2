import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Lighting Blog Pakistan | Ideas & Buying Guides | Axion',
  description: 'Lighting tips, false ceiling ideas and buying guides for Pakistani homes. Learn how to choose a bedroom, living room and stretch ceiling lights with Axion.',
};

export default function BlogLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
