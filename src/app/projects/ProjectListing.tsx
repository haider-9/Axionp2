import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import StructuredData from '@/components/StructuredData';
import { breadcrumbList, pageMetadata } from '@/lib/pageMetadata';
import { projectApplicationPath, type ProjectApplication } from '@/lib/projectApplications';
import { getProjectListing } from '@/lib/projectListing';
import { makeUrl } from '@/lib/sitemap';
import ProjectsClient from './ProjectsClient';

const APPLICATION_SPACES: Record<ProjectApplication, string> = {
  Hospitality: 'hotels, restaurants and guest spaces',
  Retail: 'shops, showrooms and display areas',
  Commercial: 'offices, workplaces and commercial interiors',
  Residential: 'homes, apartments and private outdoor spaces',
  Industrial: 'warehouses, factories and other industrial facilities',
  Healthcare: 'clinics, hospitals and care facilities',
  Architectural: 'building façades, interiors and architectural features',
  Religious: 'places of worship and gathering spaces',
};

function applicationDescription(application: ProjectApplication) {
  return `Explore Axion Lights' lighting projects for ${APPLICATION_SPACES[application]} in Pakistan.`;
}

export interface ListingPageProps {
  searchParams: Promise<{ page?: string | string[] }>;
}

async function listing(searchParams: ListingPageProps['searchParams'], application?: ProjectApplication) {
  const { page = '1' } = await searchParams;
  if (typeof page !== 'string' || !/^[1-9]\d*$/.test(page)) notFound();
  const currentPage = Number(page);
  const catalog = await getProjectListing();
  const projects = application ? catalog.filter(project => project.application === application) : catalog;
  const pageSize = 9;
  const totalPages = Math.max(1, Math.ceil(projects.length / pageSize));
  if (currentPage > totalPages) notFound();
  const offset = (currentPage - 1) * pageSize;
  const name = application ? `${application} Lighting Projects` : 'Lighting Projects';
  const base = application ? projectApplicationPath(application) : '/projects';
  const path = currentPage === 1 ? base : `${base}?page=${currentPage}`;
  const description = application
    ? applicationDescription(application)
    : 'Browse lighting projects across Pakistan, from residential ceilings and garden lights to hotel interiors, commercial spaces and building facades.';
  return {
    projects: projects.slice(offset, offset + pageSize), name, path, base, description,
    totalPages, currentPage, offset, total: projects.length,
  };
}

export async function getProjectsMetadata(searchParams: ListingPageProps['searchParams'], application?: ProjectApplication): Promise<Metadata> {
  const { projects, name, path, description, currentPage } = await listing(searchParams, application);
  const suffix = currentPage > 1 ? ` – Page ${currentPage}` : '';
  const cover = projects.find(project => project.images?.[0]);
  return pageMetadata({
    path, title: `${name} in Pakistan${suffix} | Axion Lights`,
    description: currentPage > 1 ? `Page ${currentPage}. ${description}` : description,
    image: cover?.images?.[0], imageAlt: cover?.title,
    index: !application || projects.length > 0,
  });
}

export default async function ProjectListing({ application, searchParams }: ListingPageProps & { application?: ProjectApplication }) {
  const { projects, name, path, base, description, currentPage, totalPages, offset, total } =
    await listing(searchParams, application);
  const breadcrumbs = breadcrumbList(
    { name: 'Projects', path: '/projects' },
    ...(application ? [{ name: application, path: base }] : []),
  );
  const collection = {
    '@type': 'CollectionPage',
    name, description, url: makeUrl(path),
    mainEntity: projects.length ? {
      '@type': 'ItemList',
      numberOfItems: total,
      itemListElement: projects.map((project, index) => ({
        '@type': 'ListItem', position: offset + index + 1, name: project.title,
        url: makeUrl(`/projects/${encodeURIComponent(project.slug)}`),
      })),
    } : undefined,
  };

  return (
    <>
      <StructuredData nodes={[breadcrumbs, collection]} />
      <ProjectsClient
        projects={projects}
        activeApplication={application}
        subtitle={application ? description : undefined}
        currentPage={currentPage}
        totalPages={totalPages}
        basePath={base}
      />
    </>
  );
}
