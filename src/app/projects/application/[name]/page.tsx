import { notFound } from 'next/navigation';
import ProjectListing, { getProjectsMetadata } from '../../ProjectListing';
import { getProjectApplicationBySlug } from '@/lib/projectApplications';

interface ApplicationPageProps {
  params: Promise<{ name: string }>;
}

async function resolveApplication(params: ApplicationPageProps['params']) {
  const { name } = await params;
  const application = getProjectApplicationBySlug(name);
  if (!application) notFound();
  return application;
}

export async function generateMetadata({ params }: ApplicationPageProps) {
  return getProjectsMetadata(await resolveApplication(params));
}

export default async function ProjectApplicationPage({ params }: ApplicationPageProps) {
  return <ProjectListing application={await resolveApplication(params)} />;
}
