import { revalidatePath } from 'next/cache';
import { slugifyServiceName } from '@/lib/services';

function cleanList(value: unknown, maxItems = 30): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is string => typeof item === 'string')
    .map((item) => item.trim().slice(0, 500))
    .filter(Boolean)
    .slice(0, maxItems);
}

export function parseServicePayload(body: Record<string, unknown>) {
  const name = typeof body.name === 'string' ? body.name.trim().slice(0, 160) : '';
  const rawSlug = typeof body.slug === 'string' ? body.slug.trim().toLowerCase() : '';
  const slug = rawSlug || slugifyServiceName(name);

  return {
    name,
    slug,
    shortDescription: typeof body.shortDescription === 'string' ? body.shortDescription.trim().slice(0, 600) : '',
    description: typeof body.description === 'string' ? body.description.trim().slice(0, 6000) : '',
    image: typeof body.image === 'string' ? body.image.trim().slice(0, 1000) : '',
    imageAlt: typeof body.imageAlt === 'string' ? body.imageAlt.trim().slice(0, 300) : '',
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
    relatedProjects: cleanList(body.relatedProjects, 3),
    order: typeof body.order === 'number' && Number.isFinite(body.order) ? body.order : 0,
  };
}

export function revalidateServiceRoutes(slug?: string) {
  revalidatePath('/', 'layout');
  revalidatePath('/services', 'layout');
  if (slug) revalidatePath(`/services/${slug}`);
}
