import dbConnect from '@/lib/db';
import ServiceModel from '@/models/Service';
import ProjectModel from '@/models/Project';
import { defaultServices, type ServiceItem } from '@/lib/services';

export type RelatedServiceProject = {
  slug: string;
  title: string;
  overview?: string;
  image?: string;
  application?: string;
  location?: string;
};

type ServiceDoc = {
  slug?: string;
  name?: string;
  shortDescription?: string;
  description?: string;
  image?: string;
  imageAlt?: string;
  ctaLabel?: string;
  whatsIncluded?: string[];
  deliverables?: string[];
  targetSpaces?: string[];
  highlights?: string[];
  idealFor?: string[];
  customSections?: { heading: string; points: string[] }[];
  process?: { title: string; description: string }[];
  faqs?: { question: string; answer: string }[];
  relatedProjects?: string[];
};

function cleanList(values: unknown): string[] {
  if (!Array.isArray(values)) return [];
  return values
    .filter((value): value is string => typeof value === 'string')
    .map((value) => value.trim())
    .filter(Boolean);
}

/** Normalise a database service into the shape used by the storefront. */
export function normalizeService(doc: ServiceDoc): ServiceItem {
  const highlights = cleanList(doc.deliverables).length
    ? cleanList(doc.deliverables)
    : cleanList(doc.highlights);
  const idealFor = cleanList(doc.targetSpaces).length
    ? cleanList(doc.targetSpaces)
    : cleanList(doc.idealFor);
  const whatsIncluded = cleanList(doc.whatsIncluded).length
    ? cleanList(doc.whatsIncluded)
    : highlights;

  return {
    slug: String(doc.slug || ''),
    name: String(doc.name || ''),
    shortDescription: String(doc.shortDescription || ''),
    description: String(doc.description || ''),
    image: String(doc.image || ''),
    imageAlt: String(doc.imageAlt || doc.name || ''),
    ctaLabel: String(doc.ctaLabel || 'Request a quote'),
    whatsIncluded,
    deliverables: cleanList(doc.deliverables).length ? cleanList(doc.deliverables) : highlights,
    targetSpaces: cleanList(doc.targetSpaces).length ? cleanList(doc.targetSpaces) : idealFor,
    highlights,
    idealFor,
    customSections: Array.isArray(doc.customSections)
      ? doc.customSections
          .filter((section) => section && typeof section.heading === 'string' && section.heading.trim())
          .map((section) => ({
            heading: section.heading.trim(),
            points: cleanList(section.points),
          }))
      : [],
    process: Array.isArray(doc.process)
      ? doc.process
          .filter((step) => step && typeof step.title === 'string' && step.title.trim())
          .map((step) => ({
            title: step.title.trim(),
            description: String(step.description || ''),
          }))
      : [],
    faqs: Array.isArray(doc.faqs)
      ? doc.faqs
          .filter((faq) => faq && typeof faq.question === 'string' && faq.question.trim())
          .map((faq) => ({
            question: faq.question.trim(),
            answer: String(faq.answer || ''),
          }))
      : [],
    relatedProjects: cleanList(doc.relatedProjects).slice(0, 3),
  };
}

/**
 * Returns CMS-managed services from MongoDB, falling back to the bundled
 * defaults when the database is unavailable or no services have been created.
 */
export async function getAllServices(): Promise<ServiceItem[]> {
  try {
    await dbConnect();
    const docs = await ServiceModel.find({})
      .sort({ order: 1, createdAt: 1 })
      .lean<ServiceDoc[]>();
    if (docs.length === 0) return defaultServices;
    return docs.map(normalizeService).filter((service) => service.slug && service.name);
  } catch (error) {
    console.error('[services] Falling back to default services:', error);
    return defaultServices;
  }
}

export async function findServiceBySlug(slug: string): Promise<ServiceItem | undefined> {
  const all = await getAllServices();
  return all.find((service) => service.slug === slug);
}

/** Resolve up to 3 CMS-linked completed projects in the order selected. */
export async function getRelatedProjectsBySlugs(slugs: string[]): Promise<RelatedServiceProject[]> {
  const unique = slugs.filter(Boolean).slice(0, 3);
  if (unique.length === 0) return [];
  try {
    await dbConnect();
    const docs = await ProjectModel.find(
      { slug: { $in: unique } },
      { slug: 1, title: 1, overview: 1, images: { $slice: 1 }, application: 1, location: 1, _id: 0 },
    ).lean<{ slug: string; title: string; overview?: string; images?: string[]; application?: string; location?: string }[]>();
    return unique
      .map((slug) => docs.find((project) => project.slug === slug))
      .flatMap((project) =>
        project
          ? [{
              slug: project.slug,
              title: project.title,
              overview: project.overview,
              image: project.images?.[0],
              application: project.application,
              location: project.location,
            }]
          : [],
      );
  } catch (error) {
    console.error('[services] Failed to resolve related projects:', error);
    return [];
  }
}
