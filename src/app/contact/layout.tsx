import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Contact Axion Lights | Islamabad Lighting Store & Quotes',
  description: 'Contact Axion Lights in I-9/4, Islamabad. Call or WhatsApp for LED lighting quotes, bulk orders, installation and expert consultation.',
  keywords: 'contact Axion Lights, lighting shop Islamabad, LED lights I-9 Islamabad, Bismillah Market lighting, bulk lighting order Pakistan, lighting consultation Islamabad',
};

export default function ContactLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
