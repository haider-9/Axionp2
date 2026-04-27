import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Our Lighting Projects in Pakistan | Axion Lights',
  description: 'Explore completed LED lighting projects by Axion Lights across Pakistan. See real installations for homes, offices, landscapes, and commercial spaces.',
};

export default function ProjectsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
