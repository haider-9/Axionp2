import type { ProjectApplication } from '@/lib/projectApplications';

export interface Project {
  _id: string;
  title: string;
  slug: string;
  application?: ProjectApplication;
  style: string;
  overview?: string;
  features?: string[];
  technicalSpecs?: {
    projectType?: string;
    location?: string;
    completion?: string;
    duration?: string;
    team?: string;
  };
  testimonial?: {
    text?: string;
    author?: string;
  };
  location: string;
  date: string;
  image: string;
  images?: string[];
  featured?: boolean;
  createdAt: string;
  updatedAt: string;
  relatedProjects?: string[];
}
