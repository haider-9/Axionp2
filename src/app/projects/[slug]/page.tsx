import { getSiteUrl } from '@/lib/sitemap';
import { Metadata } from "next";
import { notFound } from "next/navigation";
import { headers } from "next/headers";
import ProjectDetailClient from "./ProjectDetailClient";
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

// Fetch project data on server
const getProject = cache(async (slug: string) => {
  try {
    const headersList = await headers();
    const host = headersList.get('host') || 'localhost:3000';
    const protocol = host.includes('localhost') ? 'http' : 'https';
    const baseUrl = `${protocol}://${host}`;

    const res = await fetch(
      `${baseUrl}/api/projects/${slug}`,
      { next: { revalidate: 3600 } }
    );

    if (!res.ok) return null;

    const result = await res.json();
    return result?.data ?? result;
  } catch (error) {
    console.error('[getProject] error:', error);
    return null;
  }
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

// Generate metadata for the project
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProject(slug);

  if (!project) {
    return {
      title: 'Project Not Found | Axion Lights',
      description: 'The requested project could not be found.',
    };
  }

  return {
    title: project.metaTitle || `${project.title} | Axion Lights`,
    description: project.metaDescription || project.overview || project.content || 'Discover our premium lighting project showcasing innovative design and quality craftsmanship.',
    alternates: {
      canonical: `${getSiteUrl()}/projects/${slug}`,
    },
    openGraph: {
      title: project.metaTitle || project.title,
      description: project.metaDescription || project.overview || project.content || 'Discover our premium lighting project showcasing innovative design and quality craftsmanship.',
      images: project.images?.[0] ? [{ url: project.images[0], alt: project.title }] : [],
      type: 'article',
    },
    twitter: {
      card: 'summary_large_image',
      title: project.metaTitle || project.title,
      description: project.metaDescription || project.overview || project.content || 'Discover our premium lighting project showcasing innovative design and quality craftsmanship.',
      images: project.images?.[0] ? [project.images[0]] : [],
    },
  };
}

// Server Component
const ProjectDetailPage = async ({ params }: PageProps) => {
  const { slug } = await params;

  // Derive base URL once — reused for both fetches
  const headersList = await headers();
  const host = headersList.get('host') || 'localhost:3000';
  const protocol = host.includes('localhost') ? 'http' : 'https';
  const baseUrl = `${protocol}://${host}`;

  const project = await getProject(slug);

  if (!project) {
    notFound();
  }

  // Fetch related projects server-side in parallel with nothing else needed
  const relatedProjects = await getRelatedProjects(
    project.relatedProjects ?? [],
    baseUrl
  );

  return <ProjectDetailClient project={project} relatedProjects={relatedProjects} productsUsed={project.productsUsed} />;
};

export default ProjectDetailPage;
