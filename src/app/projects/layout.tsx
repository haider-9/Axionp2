import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Lighting Projects in Pakistan | Axion Lights Portfolio',
  description: 'Explore Axion\'s lighting projects across Pakistan: homes, offices and commercial spaces with architectural, decorative and fiber optic lighting.',
};

export default function ProjectsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
