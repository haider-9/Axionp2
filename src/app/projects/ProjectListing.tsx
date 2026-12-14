import { serializeJsonLd } from '@/lib/serializeJsonLd';
import { Suspense } from 'react';
import { headers } from 'next/headers';
import { cache } from 'react';
import { projectApplicationPath, type ProjectApplication } from '@/lib/projectApplications';
import ProjectsClient from './ProjectsClient';
import Loading from '@/loading';
import type { Metadata } from 'next';
import { getSiteUrl } from '@/lib/sitemap';
import { getImageUrl } from '@/lib/utils';
import Link from 'next/link';
import type { Project } from '@/types/project';

interface ProjectsResponse {
  success: boolean;
  data: Project[];
}

// Fetch projects from API (server-side)
const getProjects = cache(async () => {
  try {
    const headersList = await headers();
    const host = headersList.get('host') || 'localhost:3000';
    const protocol = host.includes('localhost') ? 'http' : 'https';
    const baseUrl = `${protocol}://${host}`;

    const res = await fetch(`${baseUrl}/api/projects`, {
      next: { revalidate: 3600 }, // Cache for 1 hour
    });

    if (!res.ok) {
      return [];
    }

    const result: ProjectsResponse = await res.json();

    if (!result.success || !Array.isArray(result.data)) {
      return [];
    }

    return result.data;
  } catch (error) {
    console.error('[getProjects] error:', error);
    return [];
  }
});

const APPLICATION_SPACES: Record<ProjectApplication, string> = {
  Hospitality: 'hotels, restaurants and guest spaces',
  Retail: 'shops, showrooms and display areas',
  Commercial: 'offices, workplaces and commercial interiors',
  Residential: 'homes, apartments and private outdoor spaces',
  Industrial: 'warehouses, factories and other industrial facilities',
  Healthcare: 'clinics, hospitals and care facilities',
  Municipal: 'public buildings, streets and civic spaces',
  Architectural: 'building façades, interiors and architectural features',
  Religious: 'places of worship and gathering spaces',
};

function applicationDescription(application: ProjectApplication) {
  return `Explore Axion Lights' lighting projects for ${APPLICATION_SPACES[application]} in Pakistan.`;
}

function filterProjects(projects: Project[], application: ProjectApplication) {
  return projects.filter((project) => project.application === application);
}

// Generate metadata for SEO
export async function getProjectsMetadata(application?: ProjectApplication): Promise<Metadata> {
  const headersList = await headers();
  const host = headersList.get('host') || 'axionlights.com';
  const protocol = host.includes('localhost') ? 'http' : 'https';
  const baseUrl = `${protocol}://${host}`;

  const title = 'Lighting Projects in Pakistan | Axion Lights Portfolio';
  const description = 'Explore Axion\'s lighting projects across Pakistan: homes, offices and commercial spaces with architectural, decorative and fiber optic lighting.';
  const keywords = 'lighting projects Pakistan, commercial lighting projects, architectural lighting portfolio, home lighting design Pakistan, fiber optic ceiling projects, lighting installation Pakistan';
  const ogTitle = 'Our Lighting Projects | Axion Lights';
  const ogDescription = 'See how Axion lighting transforms homes, offices and commercial spaces.';

  const url = application ? `${getSiteUrl()}${projectApplicationPath(application)}` : `${baseUrl}/projects`;
  const applicationTitle = application ? `${application} Lighting Projects in Pakistan | Axion Lights` : undefined;
  const applicationSummary = application ? applicationDescription(application) : undefined;
  const matchingProjects = application ? filterProjects(await getProjects(), application) : [];
  const coverProject = matchingProjects.find((project) => project.images?.[0]);
  const cover = coverProject?.images?.[0];
  const socialImage = cover
    ? new URL(getImageUrl(cover), getSiteUrl()).href
    : `${application ? getSiteUrl() : baseUrl}/Logo.png`;

  return {
    title: applicationTitle ?? title,
    description: applicationSummary ?? description,
    keywords: application
      ? [`${application.toLowerCase()} lighting projects Pakistan`, `${application.toLowerCase()} lighting design`, 'Axion Lights']
      : keywords,
    alternates: {
      canonical: url,
    },
    openGraph: {
      title: applicationTitle ?? ogTitle,
      description: applicationSummary ?? ogDescription,
      type: 'website',
      url,
      siteName: 'Axion Lights Pakistan',
      images: coverProject
        ? [{ url: socialImage, alt: coverProject.title }]
        : [{ url: socialImage, width: 1200, height: 630, alt: 'Axion Lights Pakistan' }],
    },
    twitter: {
      card: 'summary_large_image',
      title: applicationTitle ?? ogTitle,
      description: applicationSummary ?? ogDescription,
      images: [socialImage],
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
export default async function ProjectListing({ application }: { application?: ProjectApplication }) {
  const catalog = await getProjects();
  const projects = application
    ? filterProjects(catalog, application)
    : catalog;

  const headersList = await headers();
  const host = headersList.get('host') || 'axionlights.com';
  const protocol = host.includes('localhost') ? 'http' : 'https';
  const baseUrl = application ? getSiteUrl() : `${protocol}://${host}`;

  const url = `${baseUrl}${application ? projectApplicationPath(application) : '/projects'}`;
  const listingName = application ? `${application} Lighting Projects` : 'Axion Lights Projects';
  const subtitle = application ? applicationDescription(application) : undefined;

  // Generate ItemList schema for projects
  const projectsListSchema = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: listingName,
    description: subtitle ?? 'Portfolio of lighting installation projects',
    numberOfItems: projects.length,
    itemListElement: projects.slice(0, 10).map((project, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      item: {
        '@type': 'Project',
        name: project.title,
        url: `${baseUrl}/projects/${project.slug}`,
        image: project.images?.[0] || '',
        description: project.overview || `${project.application ?? 'Axion'} lighting project in ${project.location}`,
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
      ...(application ? [{ '@type': 'ListItem', position: 3, name: application, item: url }] : []),
    ],
  };

  // Generate CollectionPage schema
  const collectionSchema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: listingName,
    description: subtitle ?? 'Explore our portfolio of premium lighting installations',
    url,
    breadcrumb: breadcrumbSchema,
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
      {!application && <div className="sr-only">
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
                  {project.title}{project.application ? ` - ${project.application}` : ''} in {project.location} ({project.date})
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>}

      <Suspense fallback={<Loading />}>
        <ProjectsClient key={application ?? 'all'} projects={projects} activeApplication={application} subtitle={subtitle} />
      </Suspense>
    </>
  );
}
