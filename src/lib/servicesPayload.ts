import { revalidatePath, revalidateTag } from 'next/cache';
import { slugifyServiceName } from '@/lib/services';

const sectionTypes = new Set([
  'hero', 'description', 'standards', 'designGuide', 'process', 'deliverables',
  'specifications', 'whyChooseUs', 'gallery', 'projects', 'relatedProducts',
  'faqs', 'cta', 'custom',
]);

function cleanList(value: unknown, maxItems = 30): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is string => typeof item === 'string')
    .map((item) => item.trim().slice(0, 500))
    .filter(Boolean)
    .slice(0, maxItems);
}

function cleanRecords(
  value: unknown,
  fields: string[],
  maxItems = 30,
): Record<string, string>[] {
  if (!Array.isArray(value)) return [];
  return value.slice(0, maxItems).flatMap((record) => {
    if (!record || typeof record !== 'object') return [];
    const item: Record<string, string> = {};
    for (const field of fields) {
      const fieldValue = (record as Record<string, unknown>)[field];
      item[field] = typeof fieldValue === 'string' ? fieldValue.trim().slice(0, field === 'icon' ? 100 : 1000) : '';
    }
    return [item];
  });
}

function safeLink(value: unknown, limit = 1000) {
  if (typeof value !== 'string') return '';
  const link = value.trim().slice(0, limit);
  if (link.startsWith('/') && !link.startsWith('//')) return link;
  try {
    const url = new URL(link);
    return url.protocol === 'http:' || url.protocol === 'https:' ? link : '';
  } catch {
    return '';
  }
}

function parseSectionData(value: unknown) {
  const data = value && typeof value === 'object' ? value as Record<string, unknown> : {};
  const stringValue = (key: string, limit = 2000) =>
    typeof data[key] === 'string' ? (data[key] as string).trim().slice(0, limit) : '';
  return {
    intro: stringValue('intro'),
    text: stringValue('text'),
    image: stringValue('image', 1000),
    imageAlt: stringValue('imageAlt', 300),
    buttonText: stringValue('buttonText', 80),
    customHeading: stringValue('customHeading', 160),
    video: stringValue('video', 1000),
    points: cleanList(data.points, 100),
    items: cleanRecords(data.items, ['title', 'text', 'icon', 'image', 'imageAlt'], 100),
    rows: cleanRecords(data.rows, ['label', 'value'], 100),
    photos: cleanRecords(data.photos, ['image', 'caption', 'alt'], 60),
    selectedSlugs: cleanList(data.selectedSlugs, 100),
    projectCards: Array.isArray(data.projectCards)
      ? data.projectCards.slice(0, 100).flatMap((record, index) => {
          if (!record || typeof record !== 'object') return [];
          const item = record as Record<string, unknown>;
          const title = typeof item.title === 'string' ? item.title.trim().slice(0, 160) : '';
          if (!title) return [];
          return [{
            id: typeof item.id === 'string' ? item.id.slice(0, 80) : `project-card-${index}`,
            title,
            text: typeof item.text === 'string' ? item.text.trim().slice(0, 1000) : '',
            href: safeLink(item.href),
            image: typeof item.image === 'string' ? item.image.trim().slice(0, 1000) : '',
            imageAlt: typeof item.imageAlt === 'string' ? item.imageAlt.trim().slice(0, 300) : '',
          }];
        })
      : [],
    projectOverrides: Array.isArray(data.projectOverrides)
      ? data.projectOverrides.slice(0, 100).flatMap((record) => {
          if (!record || typeof record !== 'object') return [];
          const item = record as Record<string, unknown>;
          const slug = typeof item.slug === 'string' ? item.slug.trim().slice(0, 200) : '';
          if (!slug) return [];
          return [{
            slug,
            title: typeof item.title === 'string' ? item.title.trim().slice(0, 160) : '',
            text: typeof item.text === 'string' ? item.text.trim().slice(0, 1000) : '',
            image: typeof item.image === 'string' ? item.image.trim().slice(0, 1000) : '',
            imageAlt: typeof item.imageAlt === 'string' ? item.imageAlt.trim().slice(0, 300) : '',
          }];
        })
      : [],
    productNames: Array.isArray(data.productNames)
      ? data.productNames.slice(0, 100).flatMap((record) => {
          if (!record || typeof record !== 'object') return [];
          const item = record as Record<string, unknown>;
          const slug = typeof item.slug === 'string' ? item.slug.trim().slice(0, 200) : '';
          const name = typeof item.name === 'string' ? item.name.trim().slice(0, 160) : '';
          return slug && name ? [{ slug, name }] : [];
        })
      : [],
    customProducts: Array.isArray(data.customProducts)
      ? data.customProducts.slice(0, 100).flatMap((record, index) => {
          if (!record || typeof record !== 'object') return [];
          const item = record as Record<string, unknown>;
          const name = typeof item.name === 'string' ? item.name.trim().slice(0, 160) : '';
          const href = safeLink(item.href);
          if (!name || !href) return [];
          return [{
            id: typeof item.id === 'string' ? item.id.slice(0, 80) : `custom-product-${index}`,
            name,
            href,
          }];
        })
      : [],
  };
}

export function parseServicePayload(body: Record<string, unknown>) {
  const name = typeof body.name === 'string' ? body.name.trim().slice(0, 160) : '';
  const rawSlug = typeof body.slug === 'string' ? body.slug.trim().toLowerCase() : '';
  const slug = rawSlug || slugifyServiceName(name);
  const image = typeof body.image === 'string' ? body.image.trim().slice(0, 1000) : '';
  const standardsOverride = Array.isArray(body.standardsOverride)
    ? cleanRecords(body.standardsOverride, ['icon', 'title', 'text'], 4).map((item) => ({
        ...item,
        title: item.title.slice(0, 100),
        text: item.text.slice(0, 300),
      }))
    : null;
  const whyChooseUsOverride = Array.isArray(body.whyChooseUsOverride)
    ? cleanRecords(body.whyChooseUsOverride, ['title', 'text'], 8)
    : null;

  return {
    name,
    slug,
    shortDescription: typeof body.shortDescription === 'string' ? body.shortDescription.trim().slice(0, 120) : '',
    description: typeof body.description === 'string' ? body.description.trim().slice(0, 6000) : '',
    image,
    imageAlt: typeof body.imageAlt === 'string' ? body.imageAlt.trim().slice(0, 300) : '',
    cardImage: typeof body.cardImage === 'string' ? body.cardImage.trim().slice(0, 1000) : image,
    mainImage: typeof body.mainImage === 'string' ? body.mainImage.trim().slice(0, 1000) : image,
    mobileImage: typeof body.mobileImage === 'string' ? body.mobileImage.trim().slice(0, 1000) : '',
    mainHeading: typeof body.mainHeading === 'string' ? body.mainHeading.trim().slice(0, 160) : name,
    whatsappMessage: typeof body.whatsappMessage === 'string' ? body.whatsappMessage.trim().slice(0, 1000) : '',
    status: body.status === 'draft' ? 'draft' : 'published',
    menuOrder: typeof body.menuOrder === 'number' && Number.isFinite(body.menuOrder)
      ? body.menuOrder
      : typeof body.order === 'number' && Number.isFinite(body.order) ? body.order : 0,
    seoTitle: typeof body.seoTitle === 'string' ? body.seoTitle.trim().slice(0, 160) : '',
    metaDescription: typeof body.metaDescription === 'string' ? body.metaDescription.trim().slice(0, 320) : '',
    socialImage: typeof body.socialImage === 'string' ? body.socialImage.trim().slice(0, 1000) : '',
    oldSlugs: cleanList(body.oldSlugs, 30),
    sections: Array.isArray(body.sections)
      ? body.sections.slice(0, 30).flatMap((section, index) => {
          const item = (section ?? {}) as Record<string, unknown>;
          const type = typeof item.type === 'string' ? item.type : '';
          if (!sectionTypes.has(type)) return [];
          return [{
            id: typeof item.id === 'string' ? item.id.slice(0, 80) : `section-${index}`,
            type,
            heading: typeof item.heading === 'string' ? item.heading.trim().slice(0, 160) : '',
            visible: item.visible !== false,
            data: parseSectionData(item.data),
          }];
        })
      : [],
    standardsOverride,
    whyChooseUsOverride,
    ctaLabel: typeof body.ctaLabel === 'string' ? body.ctaLabel.trim().slice(0, 80) : 'Request a quote',
    whatsIncluded: cleanList(body.whatsIncluded),
    deliverables: cleanList(body.deliverables),
    targetSpaces: cleanList(body.targetSpaces),
    highlights: cleanList(body.highlights),
    idealFor: cleanList(body.idealFor),
    customSections: Array.isArray(body.customSections)
      ? body.customSections
          .slice(0, 12)
          .map((section) => {
            const item = (section ?? {}) as Record<string, unknown>;
            return {
              heading: typeof item.heading === 'string' ? item.heading.trim().slice(0, 160) : '',
              points: cleanList(item.points),
            };
          })
          .filter((section) => section.heading)
      : [],
    process: Array.isArray(body.process)
      ? body.process
          .slice(0, 10)
          .map((step) => {
            const item = (step ?? {}) as Record<string, unknown>;
            return {
              title: typeof item.title === 'string' ? item.title.trim().slice(0, 160) : '',
              description: typeof item.description === 'string' ? item.description.trim().slice(0, 1000) : '',
            };
          })
          .filter((step) => step.title)
      : [],
    faqs: Array.isArray(body.faqs)
      ? body.faqs
          .slice(0, 20)
          .map((faq) => {
            const item = (faq ?? {}) as Record<string, unknown>;
            return {
              question: typeof item.question === 'string' ? item.question.trim().slice(0, 300) : '',
              answer: typeof item.answer === 'string' ? item.answer.trim().slice(0, 2000) : '',
            };
          })
          .filter((faq) => faq.question)
      : [],
    relatedProjects: cleanList(body.relatedProjects, 100),
    order: typeof body.order === 'number' && Number.isFinite(body.order)
      ? body.order
      : typeof body.menuOrder === 'number' && Number.isFinite(body.menuOrder) ? body.menuOrder : 0,
  };
}

export function revalidateServiceRoutes(slug?: string) {
  revalidateTag('cms-services', { expire: 0 });
  revalidatePath('/', 'layout');
  revalidatePath('/services', 'layout');
  revalidatePath('/sitemap.xml');
  if (slug) revalidatePath(`/services/${slug}`);
}
