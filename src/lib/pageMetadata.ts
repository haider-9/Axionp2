import type { Metadata } from 'next';
import { getSiteUrl, makeUrl } from '@/lib/sitemap';

type PageDetails = {
  path: string;
  title: string;
  description: string;
  image?: string;
  imageAlt?: string;
  index?: boolean;
};

export const lightingImage = '/Living_Room_Modern1.jpg';

export function imageUrl(image?: string) {
  return new URL(image || lightingImage, getSiteUrl()).href;
}

export function pageMetadata({
  path, title, description, image, imageAlt, index = true,
}: PageDetails): Metadata {
  const url = makeUrl(path);
  const images = [{
    url: imageUrl(image),
    alt: image && imageAlt ? imageAlt : 'Architectural lighting by Axion Lights',
  }];

  return {
    // Page titles include their own branding or an exact title supplied by the editor.
    title: { absolute: title },
    description,
    alternates: { canonical: url },
    openGraph: {
      title, description, url, images,
      type: 'website',
      siteName: 'Axion Lights Pakistan',
      locale: 'en_PK',
    },
    twitter: { card: 'summary_large_image', title, description, images },
    robots: {
      index, follow: true,
      googleBot: {
        index, follow: true,
        'max-image-preview': 'large', 'max-snippet': -1, 'max-video-preview': -1,
      },
    },
  };
}

export function breadcrumbList(...pages: { name: string; path: string }[]) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: [{ name: 'Home', path: '/' }, ...pages].map(({ name, path }, index) => ({
      '@type': 'ListItem', position: index + 1, name, item: makeUrl(path),
    })),
  };
}

export function faqNodes(faqs: { question: string; answer: string }[]) {
  const mainEntity = faqs.filter(({ question, answer }) => question.trim() && answer.trim())
    .map(({ question, answer }) => ({
      '@type': 'Question', name: question,
      acceptedAnswer: { '@type': 'Answer', text: answer },
    }));
  return mainEntity.length ? [{ '@type': 'FAQPage', mainEntity }] : [];
}
