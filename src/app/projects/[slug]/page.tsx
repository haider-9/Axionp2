import { makeUrl } from '@/lib/sitemap';
import StructuredData from '@/components/StructuredData';
import { breadcrumbList, imageUrl, pageMetadata } from '@/lib/pageMetadata';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { headers } from 'next/headers';
import ProjectDetailClient from './ProjectDetailClient';
import { cache } from 'react';

interface PageProps {
  params: Promise<{
    slug: string;
  }>;
}

interface RelatedProject {
  slug: string;
  title: string;
  images?: string[];
  overview?: string;
  application?: string;
  location?: string;
}

async function projectApiOrigin() {
  const headersList = await headers();
  const host = headersList.get('host') || 'localhost:3000';
  const protocol = /^(localhost|127\.0\.0\.1)(:|$)/.test(host) ? 'http' : 'https';
  return `${protocol}://${host}`;
}

const getProject = cache(async (slug: string) => {
  const baseUrl = await projectApiOrigin();
  const res = await fetch(
    `${baseUrl}/api/projects/${encodeURIComponent(slug)}`,
    { next: { revalidate: 3600 } }
  );

  if (res.status === 404) notFound();
  if (!res.ok) throw new Error(`Project lookup failed (${res.status})`);
  const result = await res.json();
  return result.data;
});

// Fetch related project cards server-side — zero client JS cost
async function getRelatedProjects(slugs: string[], baseUrl: string): Promise<RelatedProject[]> {
  if (!slugs || slugs.length === 0) return [];
  try {
    const res = await fetch(
      `${baseUrl}/api/projects/by-slugs?slugs=${slugs.join(',')}`,
      { next: { revalidate: 3600 } }
    );
    if (!res.ok) return [];
    const result = await res.json();
    return result.success ? result.data : [];
  } catch {
    return [];
  }
}

function projectDescription(project: { title: string; metaDescription?: string; overview?: string; content?: string }) {
  if (project.metaDescription?.trim()) return project.metaDescription.trim();
  const text = (project.overview || project.content || '').trim().replace(/\s+/g, ' ');
  if (!text) return `Explore the lighting design and installation for ${project.title} by Axion Lights in Pakistan.`;
  return text.length <= 160 ? text : text.slice(0, 157).replace(/\s+\S*$/, '') + '…';
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProject(slug);
  return pageMetadata({
    path: `/projects/${encodeURIComponent(slug)}`,
    title: project.metaTitle?.trim() || `${project.title} | Axion Lights`,
    description: projectDescription(project),
    image: project.images?.[0], imageAlt: project.title,
  });
}

// Server Component
const ProjectDetailPage = async ({ params }: PageProps) => {
  const { slug } = await params;

  const project = await getProject(slug);
  const relatedProjects = await getRelatedProjects(project.relatedProjects ?? [], await projectApiOrigin());

  const path = `/projects/${encodeURIComponent(slug)}`;
  return (
    <>
      <StructuredData nodes={[
        breadcrumbList({ name: 'Projects', path: '/projects' }, { name: project.title, path }),
        {
          '@type': 'WebPage', name: project.title, url: makeUrl(path),
          description: projectDescription(project),
          image: project.images?.[0] ? imageUrl(project.images[0]) : undefined,
        },
      ]} />
      <ProjectDetailClient project={project} relatedProjects={relatedProjects} productsUsed={project.productsUsed} />
    </>
  );
};

export default ProjectDetailPage;
