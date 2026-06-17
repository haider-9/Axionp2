import { Metadata } from "next";
import { notFound } from "next/navigation";
import { headers } from "next/headers";
import ProjectDetailClient from "./ProjectDetailClient";

interface PageProps {
  params: Promise<{
    slug: string;
  }>;
}

// Fetch project data on server
async function getProject(slug: string) {
  try {
    // Derive base URL from request headers (works on Vercel + localhost)
    const headersList = await headers();
    const host = headersList.get('host') || 'localhost:3000';
    const protocol = host.includes('localhost') ? 'http' : 'https';
    const baseUrl = `${protocol}://${host}`;

    const res = await fetch(
      `${baseUrl}/api/projects/${slug}`,
      {
        next: { revalidate: 3600 }, // ISR: Revalidate every hour for SEO
      }
    );

    if (!res.ok) return null;

    const result = await res.json();
    return result?.data ?? result;
  } catch (error) {
    console.error('[getProject] error:', error);
    return null;
  }
}

// Generate metadata for the project
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  
  const project = await getProject(slug);
  
  if (!project) {
    return {
      title: 'Project Not Found | Axion Lighting Solutions',
      description: 'The requested project could not be found.',
    };
  }

  return {
    title: `${project.title} | Axion Lighting Solutions`,
    description: project.overview || project.content || 'Discover our premium lighting project showcasing innovative design and quality craftsmanship.',
    alternates: {
      canonical: `https://axionlights.com/projects/${slug}`,
    },
    openGraph: {
      title: project.title,
      description: project.overview || project.content || 'Discover our premium lighting project showcasing innovative design and quality craftsmanship.',
      images: project.images?.[0] ? [{ url: project.images[0], alt: project.title }] : [],
      type: 'article',
    },
    twitter: {
      card: 'summary_large_image',
      title: project.title,
      description: project.overview || project.content || 'Discover our premium lighting project showcasing innovative design and quality craftsmanship.',
      images: project.images?.[0] ? [project.images[0]] : [],
    },
  };
}

// Server Component - Fetches data on server for SEO
const ProjectDetailPage = async ({ params }: PageProps) => {
  const { slug } = await params;
  
  // Fetch project data on server
  const project = await getProject(slug);

  // Return 404 if project not found
  if (!project) {
    notFound();
  }

  // Pass server-fetched data to client component
  return <ProjectDetailClient project={project} />;
};

export default ProjectDetailPage;
