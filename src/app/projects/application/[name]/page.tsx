import { notFound } from 'next/navigation';
import ProjectListing, { getProjectsMetadata, type ListingPageProps } from '../../ProjectListing';
import { getProjectApplicationBySlug } from '@/lib/projectApplications';

interface ApplicationPageProps extends ListingPageProps {
  params: Promise<{ name: string }>;
}

async function resolveApplication(params: ApplicationPageProps['params']) {
  const { name } = await params;
  const application = getProjectApplicationBySlug(name);
  if (!application) notFound();
  return application;
}

export async function generateMetadata({ params, searchParams }: ApplicationPageProps) {
  return getProjectsMetadata(searchParams, await resolveApplication(params));
}

export default async function ProjectApplicationPage({ params, searchParams }: ApplicationPageProps) {
  return <ProjectListing searchParams={searchParams} application={await resolveApplication(params)} />;
}
