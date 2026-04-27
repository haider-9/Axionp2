import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Contact Axion Lights Pakistan | LED Lighting Experts',
  description: 'Get in touch with Axion Lights for LED lighting inquiries in Pakistan. Contact our team for product details, pricing, and project consultations.',
};

export default function ContactLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
