import dbConnect from '@/lib/db';
import { unstable_cache } from 'next/cache';
import ServiceModel from '@/models/Service';
import ProjectModel from '@/models/Project';
import ProductModel from '@/models/Products';
import { defaultServices, type ServiceItem } from '@/lib/services';
import { getProductCardPriceRange, type ProductCardPriceRange } from '@/features/catalog/pricing';

export type RelatedServiceProject = {
  slug: string;
  title: string;
  overview?: string;
  image?: string;
  imageAlt?: string;
  href?: string;
  application?: string;
  location?: string;
};

export type RelatedServiceProduct = {
  slug: string;
  name: string;
  image?: string;
  price?: number;
  priceRange?: ProductCardPriceRange;
  rating?: number;
  numReviews?: number;
};

type ServiceDoc = {
  _id?: unknown;
  updatedAt?: Date | string;
  deletedAt?: Date | string | null;
  slug?: string;
  name?: string;
  shortDescription?: string;
  description?: string;
  image?: string;
  imageAlt?: string;
  cardImage?: string;
  mainImage?: string;
  mobileImage?: string;
  mainHeading?: string;
  whatsappMessage?: string;
  status?: 'draft' | 'published';
  menuOrder?: number;
  seoTitle?: string;
  metaDescription?: string;
  socialImage?: string;
  oldSlugs?: string[];
  sections?: ServiceItem['sections'];
  standardsOverride?: ServiceItem['standardsOverride'];
  whyChooseUsOverride?: ServiceItem['whyChooseUsOverride'];
  order?: number;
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

async function readServiceDocuments(): Promise<ServiceDoc[]> {
  await dbConnect();
  const docs = await ServiceModel.find({})
    .sort({ menuOrder: 1, order: 1, createdAt: 1 })
    .lean<ServiceDoc[]>();
  return JSON.parse(JSON.stringify(docs)) as ServiceDoc[];
}
const cachedServiceDocuments = unstable_cache(readServiceDocuments, ['cms-service-documents-v2'], {
  revalidate: 60, tags: ['cms-services'],
});

const readRelatedProjects = unstable_cache(async (slugs: string[]): Promise<RelatedServiceProject[]> => {
  await dbConnect();
  const docs = await ProjectModel.find(
    { slug: { $in: slugs } },
    { slug: 1, title: 1, overview: 1, images: { $slice: 1 }, application: 1, location: 1, _id: 0 },
  ).lean<{ slug: string; title: string; overview?: string; images?: string[]; application?: string; location?: string }[]>();
  return slugs
    .map((slug) => docs.find((project) => project.slug === slug))
    .flatMap((project) => project ? [{
      slug: project.slug,
      title: project.title,
      overview: project.overview,
      image: project.images?.[0],
      imageAlt: project.title,
      application: project.application,
      location: project.location,
    }] : []);
}, ['cms-service-related-projects'], { revalidate: 60 });

const readRelatedProducts = unstable_cache(async (slugs: string[]): Promise<RelatedServiceProduct[]> => {
  await dbConnect();
  const docs = await ProductModel.find(
    { slug: { $in: slugs } },
    { slug: 1, name: 1, images: { $slice: 1 }, price: 1, variants: 1, rating: 1, numReviews: 1, _id: 0 },
  ).lean<{
    slug: string;
    name: string;
    images?: string[];
    price?: number;
    variants?: Parameters<typeof getProductCardPriceRange>[1];
    rating?: number;
    numReviews?: number;
  }[]>();
  return slugs.flatMap((slug) => {
    const product = docs.find((item) => item.slug === slug);
    return product ? [{
      slug,
      name: product.name,
      image: product.images?.[0],
      price: product.price,
      priceRange: getProductCardPriceRange(product.price ?? 0, product.variants),
      rating: product.rating,
      numReviews: product.numReviews,
    }] : [];
  });
}, ['cms-service-related-products'], { revalidate: 60 });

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
    revision: serviceRevision(doc),
    updatedAt: doc.updatedAt instanceof Date ? doc.updatedAt.toISOString() : doc.updatedAt,
    slug: String(doc.slug || ''),
    name: String(doc.name || ''),
    shortDescription: String(doc.shortDescription || ''),
    description: String(doc.description || ''),
    image: String(doc.image || ''),
    imageAlt: String(doc.imageAlt || doc.name || ''),
    cardImage: String(doc.cardImage || doc.image || ''),
    mainImage: String(doc.mainImage || doc.image || ''),
    mobileImage: String(doc.mobileImage || ''),
    mainHeading: String(doc.mainHeading || doc.name || ''),
    whatsappMessage: String(doc.whatsappMessage || ''),
    status: doc.status === 'published' ? 'published' : 'draft',
    menuOrder: Number(doc.menuOrder ?? doc.order ?? 0),
    seoTitle: String(doc.seoTitle || ''),
    metaDescription: String(doc.metaDescription || ''),
    socialImage: String(doc.socialImage || ''),
    oldSlugs: cleanList(doc.oldSlugs),
    sections: doc.sections?.length ? doc.sections : undefined,
    standardsOverride: Array.isArray(doc.standardsOverride) ? doc.standardsOverride : undefined,
    whyChooseUsOverride: Array.isArray(doc.whyChooseUsOverride) ? doc.whyChooseUsOverride : undefined,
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
    relatedProjects: cleanList(doc.relatedProjects).slice(0, 100),
  };
}

export function serviceRevision(doc: ServiceDoc) {
  if (!doc._id) return 'bundled';
  return `${doc._id}-${doc.updatedAt ? new Date(doc.updatedAt).getTime() : 0}`;
}

// Deleted defaults still reserve their original identity, even after a rename.
export function mergeServices(docs: ServiceDoc[]) {
  const reserved = new Set(docs.flatMap(doc => [doc.slug, ...(doc.oldSlugs || [])]));
  const saved = docs.filter(doc => !doc.deletedAt && doc.slug && doc.name).map(normalizeService);
  const defaults = defaultServices.filter(service => !reserved.has(service.slug))
    .map(service => normalizeService({ ...service, status: 'published' }));
  return [...saved, ...defaults].sort((a, b) => (a.menuOrder ?? 0) - (b.menuOrder ?? 0));
}

export async function getAllServices(fresh = false): Promise<ServiceItem[]> {
  const docs = fresh ? await readServiceDocuments() : await cachedServiceDocuments();
  return mergeServices(docs);
}

export function publicService(service: ServiceItem): ServiceItem {
  const result = { ...service };
  delete result.revision;
  delete result.oldSlugs;
  if (service.sections) {
    const visible = service.sections.filter(section => section.visible);
    result.sections = visible;
    // Legacy mirrors must not make hidden content public via metadata or fallbacks.
    result.description = visible.find(section => section.type === 'description')?.data.text || '';
    result.faqs = [];
    result.process = [];
    result.customSections = [];
    result.relatedProjects = [];
    result.highlights = [];
    result.deliverables = [];
    result.whatsIncluded = [];
    result.idealFor = [];
    result.targetSpaces = [];
    if (!visible.some(section => section.type === 'standards')) delete result.standardsOverride;
    if (!visible.some(section => section.type === 'whyChooseUs')) delete result.whyChooseUsOverride;
  }
  return result;
}

export function serviceCard(service: ServiceItem) {
  return {
    slug: service.slug, name: service.name, mainHeading: service.mainHeading,
    imageAlt: service.imageAlt, shortDescription: service.shortDescription,
    cardImage: service.cardImage || service.mainImage || service.image,
  };
}

export async function getPublishedServices(): Promise<ServiceItem[]> {
  return (await getAllServices()).filter(service => service.status === 'published').map(publicService);
}

export async function findServiceByOldSlug(slug: string): Promise<ServiceItem | undefined> {
  const all = await getAllServices();
  return all.find(service => service.status === 'published' && service.oldSlugs?.includes(slug));
}

/** Resolve CMS-linked completed projects in the order selected. */
export async function getRelatedProjectsBySlugs(slugs: string[]): Promise<RelatedServiceProject[]> {
  const unique = [...new Set(slugs.filter(Boolean))].slice(0, 100);
  if (unique.length === 0) return [];
  try {
    return await readRelatedProjects(unique);
  } catch (error) {
    console.error('[services] Failed to resolve related projects:', error);
    return [];
  }
}

export async function getRelatedProductsBySlugs(slugs: string[]): Promise<RelatedServiceProduct[]> {
  const unique = [...new Set(slugs.filter(Boolean))].slice(0, 100);
  if (!unique.length) return [];
  try {
    return await readRelatedProducts(unique);
  } catch (error) {
    console.error('[services] Failed to resolve related products:', error);
    return [];
  }
}
