import { Metadata } from "next";
import ProjectDetailClient from "./ProjectDetailClient";

interface PageProps {
  params: Promise<{
    slug: string;
  }>;
}

// Generate metadata for the project
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  
  try {
    // Fetch the project data
    const response = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/api/projects/${slug}`, {
      cache: 'no-store'
    });
    
    if (response.ok) {
      const result = await response.json();
      const project = result?.data ?? result;
      
      if (project) {
        return {
          title: `${project.title} | Axion Lighting Solutions`,
          description: project.overview || project.content || 'Discover our premium lighting project showcasing innovative design and quality craftsmanship.',
          alternates: {
            canonical: `/projects/${slug}`,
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
    }
  } catch (error) {
    console.error('Error fetching project for metadata:', error);
  }
  
  // Fallback metadata
  return {
    title: 'Project | Axion Lighting Solutions',
    description: 'Discover our premium lighting projects showcasing innovative design and quality craftsmanship.',
  };
}

const ProjectDetailPage: React.FC<{ params: Promise<{ slug: string }> }> = async ({ params }) => {
  const { slug } = await params;
  return <ProjectDetailClient slug={slug} />;
};

export default ProjectDetailPage;
