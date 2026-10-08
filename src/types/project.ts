export interface Project {
  _id: string;
  title: string;
  slug: string;
  category: string;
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
