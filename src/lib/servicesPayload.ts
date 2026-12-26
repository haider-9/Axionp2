import { revalidatePath, revalidateTag } from 'next/cache';
import { z } from 'zod';
import { slugifyServiceName } from '@/lib/services';
import { isMediaUrl, isServiceLink } from '@/lib/serviceMedia';

const text = (max: number) => z.string().trim().max(max).default('');
const required = (max: number) => z.string().trim().min(1).max(max);
const media = text(1000).refine(isMediaUrl, 'Use a local path or an approved HTTPS media URL.');
const link = text(1000).refine(isServiceLink, 'Enter a valid website link or local path.');
const list = (max = 30) => z.array(text(500)).max(max).default([]).transform(items => items.filter(Boolean));
const pair = z.object({ title: text(160), text: text(1000) });
const project = z.object({
  title: text(160), text: text(1000), image: media, imageAlt: text(300),
});
const sectionData = z.object({
  intro: text(2000), text: text(6000), image: media, imageAlt: text(300), video: media,
  buttonText: text(80), secondaryButtonText: text(80), secondaryButtonHref: link,
  quote: text(2000), attribution: text(300), customHeading: text(160),
  points: list(100),
  items: z.array(pair.extend({ icon: text(100), image: media, imageAlt: text(300) })).max(100),
  rows: z.array(z.object({ label: text(1000), value: text(1000) })).max(100),
  photos: z.array(z.object({ image: media, caption: text(1000), alt: text(1000) })).max(60),
  selectedSlugs: list(100),
  projectCards: z.array(project.extend({ id: required(80), href: link })).max(100),
  projectOverrides: z.array(project.extend({ slug: required(200) })).max(100),
  productNames: z.array(z.object({ slug: required(200), name: text(160) })).max(100),
  customProducts: z.array(z.object({ id: required(80), name: text(160), href: link })).max(100),
}).partial();
const section = z.object({
  id: required(80),
  type: z.enum([
    'hero', 'description', 'standards', 'designGuide', 'process', 'deliverables',
    'specifications', 'whyChooseUs', 'teamQuote', 'gallery', 'projects', 'relatedProducts',
    'faqs', 'cta', 'custom',
  ]),
  heading: text(160), visible: z.boolean().default(true), data: sectionData.default({}),
});
const schema = z.object({
  name: required(160), slug: text(160), shortDescription: text(120), description: text(6000),
  image: media, imageAlt: text(300), cardImage: media, mainImage: media, mobileImage: media,
  mainHeading: text(160), whatsappMessage: text(1000),
  status: z.enum(['draft', 'published']).default('draft'),
  menuOrder: z.number().finite().optional(), order: z.number().finite().optional(),
  seoTitle: text(160), metaDescription: text(320), socialImage: media,
  sections: z.array(section).max(30).default([]).refine(
    sections => new Set(sections.map(item => item.id)).size === sections.length,
    'Section IDs must be unique.',
  ),
  standardsOverride: z.array(z.object({
    icon: text(100), title: required(100), text: required(300),
  })).max(4).nullish(),
  whyChooseUsOverride: z.array(z.object({ title: required(160), text: required(1000) })).max(8).nullish(),
  ctaLabel: text(80), whatsIncluded: list(), deliverables: list(), targetSpaces: list(),
  highlights: list(), idealFor: list(), relatedProjects: list(100),
  customSections: z.array(z.object({ heading: required(160), points: list() })).max(12).default([]),
  process: z.array(z.object({ title: required(160), description: text(1000) })).max(10).default([]),
  faqs: z.array(z.object({ question: required(300), answer: required(2000) })).max(20).default([]),
});

export function parseServicePayload(body: Record<string, unknown>) {
  const data = schema.parse(body);
  const slug = data.slug.toLowerCase() || slugifyServiceName(data.name);
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || ['new', 'settings'].includes(slug)) {
    throw new ServiceInputError('Enter a unique address with lowercase letters, numbers and single hyphens. “new” and “settings” are reserved.');
  }
  const menuOrder = data.menuOrder ?? data.order ?? 0;
  return {
    ...data, slug, menuOrder, order: menuOrder,
    cardImage: data.cardImage || data.mainImage || data.image,
    mainImage: data.mainImage || data.image,
    mainHeading: data.mainHeading || data.name,
    ctaLabel: data.ctaLabel || 'Request a quote',
    standardsOverride: data.standardsOverride ?? null,
    whyChooseUsOverride: data.whyChooseUsOverride ?? null,
  };
}

class ServiceInputError extends Error {}

export function serviceInputError(error: unknown) {
  if (error instanceof ServiceInputError) return error.message;
  if (error instanceof z.ZodError) {
    const issue = error.issues[0];
    return `${issue.path.join('.') || 'Service'} — ${issue.message}`;
  }
}

export function revalidateServiceRoutes(...slugs: string[]) {
  revalidateTag('cms-services', { expire: 0 });
  revalidatePath('/services', 'layout');
  revalidatePath('/sitemap.xml');
  for (const slug of new Set(slugs)) revalidatePath(`/services/${slug}`);
}
