import ProjectListing, { getProjectsMetadata, type ListingPageProps } from './ProjectListing';

export function generateMetadata({ searchParams }: ListingPageProps) {
  return getProjectsMetadata(searchParams);
}

export default function ProjectsPage({ searchParams }: ListingPageProps) {
  return <ProjectListing searchParams={searchParams} />;
}
