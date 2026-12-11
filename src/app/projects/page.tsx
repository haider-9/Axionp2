import { serializeJsonLd } from '@/lib/serializeJsonLd';
import { Suspense } from 'react';
import { headers } from 'next/headers';
import ProjectsClient from './ProjectsClient';
import Loading from '@/loading';
import { Metadata } from 'next';
import Link from 'next/link';
import type { Project } from '@/types/project';

interface ProjectsResponse {
  success: boolean;
  data: Project[];
}

// Fetch projects from API (server-side)
async function getProjects(): Promise<{ projects: Project[]; categories: string[] }> {
  try {
    const headersList = await headers();
    const host = headersList.get('host') || 'localhost:3000';
    const protocol = host.includes('localhost') ? 'http' : 'https';
    const baseUrl = `${protocol}://${host}`;

    const res = await fetch(`${baseUrl}/api/projects`, {
      next: { revalidate: 3600 }, // Cache for 1 hour
    });

    if (!res.ok) {
      return { projects: [], categories: ['All'] };
    }

    const result: ProjectsResponse = await res.json();

    if (!result.success || !Array.isArray(result.data)) {
      return { projects: [], categories: ['All'] };
    }

    const projects = result.data;

    // Extract unique categories
    const uniqueCategories = [
      'All',
      ...new Set(projects.map((p) => p.category).filter(Boolean)),
    ];

    return {
      projects,
      categories: uniqueCategories as string[],
    };
  } catch (error) {
    console.error('[getProjects] error:', error);
    return { projects: [], categories: ['All'] };
  }
}

// Generate metadata for SEO
export async function generateMetadata(): Promise<Metadata> {
  const headersList = await headers();
  const host = headersList.get('host') || 'axionlights.com';
  const protocol = host.includes('localhost') ? 'http' : 'https';
  const baseUrl = `${protocol}://${host}`;

  const title = 'Lighting Projects in Pakistan | Axion Lights Portfolio';
  const description = 'Explore Axion\'s lighting projects across Pakistan: homes, offices and commercial spaces with architectural, decorative and fiber optic lighting.';
  const keywords = 'lighting projects Pakistan, commercial lighting projects, architectural lighting portfolio, home lighting design Pakistan, fiber optic ceiling projects, lighting installation Pakistan';
  const ogTitle = 'Our Lighting Projects | Axion Lights';
  const ogDescription = 'See how Axion lighting transforms homes, offices and commercial spaces.';

  return {
    title,
    description,
    keywords,
    alternates: {
      canonical: `${baseUrl}/projects`,
    },
    openGraph: {
      title: ogTitle,
      description: ogDescription,
      type: 'website',
      url: `${baseUrl}/projects`,
      siteName: 'Axion Lights Pakistan',
      images: [
        {
          url: `${baseUrl}/Logo.png`,
          width: 1200,
          height: 630,
          alt: 'Axion Lights Pakistan',
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: ogTitle,
      description: ogDescription,
      images: [`${baseUrl}/Logo.png`],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-video-preview': -1,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
  };
}

// Main Server Component
export default async function ProjectsPage() {
  // Fetch projects on server
  const { projects, categories } = await getProjects();

  // Get base URL for schema
  const headersList = await headers();
  const host = headersList.get('host') || 'axionlights.com';
  const protocol = host.includes('localhost') ? 'http' : 'https';
  const baseUrl = `${protocol}://${host}`;

  // Generate ItemList schema for projects
  const projectsListSchema = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Axion Lights Projects',
    description: 'Portfolio of lighting installation projects',
    numberOfItems: projects.length,
    itemListElement: projects.slice(0, 10).map((project, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      item: {
        '@type': 'Project',
        name: project.title,
        url: `${baseUrl}/projects/${project.slug}`,
        image: project.images?.[0] || '',
        description: project.overview || `${project.category} lighting project in ${project.location}`,
        dateCompleted: project.date,
        address: {
          '@type': 'PostalAddress',
          addressLocality: project.location,
        },
      },
    })),
  };

  // Generate BreadcrumbList schema
  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: baseUrl,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Projects',
        item: `${baseUrl}/projects`,
      },
    ],
  };

  // Generate CollectionPage schema
  const collectionSchema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'Axion Lights Projects',
    description: 'Explore our portfolio of premium lighting installations',
    url: `${baseUrl}/projects`,
    breadcrumb: {
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'Home',
          item: baseUrl,
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: 'Projects',
        },
      ],
    },
  };

  return (
    <>
      {/* JSON-LD Schema for Projects List */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(projectsListSchema) }}
      />

      {/* JSON-LD Schema for Collection Page */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(collectionSchema) }}
      />

      {/* JSON-LD Schema for Breadcrumbs */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbSchema) }}
      />

      {/* SEO-friendly project links (hidden but crawlable) */}
      <div className="sr-only">
        <h1>Lighting Projects Portfolio - Axion Lights</h1>
        <p>
          Browse our portfolio of {projects.length} completed lighting installation projects. 
          From residential to commercial spaces, see how we transform environments with premium lighting design.
        </p>
        <nav aria-label="Project links">
          <ul>
            {projects.map((project) => (
              <li key={project._id}>
                <Link href={`/projects/${project.slug}`}>
                  {project.title} - {project.category} in {project.location} ({project.date})
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <Suspense fallback={<Loading />}>
        <ProjectsClient initialProjects={projects} initialCategories={categories} />
      </Suspense>
    </>
  );
}
