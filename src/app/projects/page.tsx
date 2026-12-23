import ProjectListing, { getProjectsMetadata } from './ProjectListing';

export function generateMetadata() {
  return getProjectsMetadata();
}

export default function ProjectsPage() {
  return <ProjectListing />;
}
