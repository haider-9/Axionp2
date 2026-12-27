import StructuredData from '@/components/StructuredData';
import { breadcrumbList, faqNodes, pageMetadata } from '@/lib/pageMetadata';
import { getProjectListing } from '@/lib/projectListing';
import { getPublishedServices, serviceCard } from '@/lib/servicesServer';
import { makeUrl } from '@/lib/sitemap';
import ServicesClient from './ServicesClient';

const title = 'Lighting Design & Installation in Pakistan | Axion Lights';
const description = 'Explore lighting design, electrical planning, fixture supply and installation across Pakistan. Compare services and request a quote for your home or business.';

export const metadata = pageMetadata({ path: '/services', title, description });

const servicesFaqs = [
  { question: 'What lighting services does Axion provide?', answer: 'We handle lighting design, material planning, supply, installation, and handover. Available services include indoor and outdoor lighting, facade lighting, linear profiles, stretch ceilings, and project-specific systems.' },
  { question: 'Can you help choose the right lighting service for my project?', answer: 'Yes. Share your project type, location, plans, and current stage through the quotation form. Our team can recommend a suitable scope and products.' },
  { question: 'Do you provide both the fixtures and installation?', answer: 'Yes. Our team can coordinate fixtures, drivers, profiles, wiring, and installation so the selected products work together.' },
  { question: 'Which areas do you serve?', answer: 'Axion provides lighting design, supply, and installation across Pakistan. Share your city and project details so we can confirm availability.' },
  { question: 'How do I request a quote?', answer: 'Use the project quotation form on this page to tell us about your project, required services, stage, and city. Our team will follow up with next steps.' },
];

export default async function ServicesPage() {
  const [services, projects] = await Promise.all([
    getPublishedServices(),
    getProjectListing().catch(error => {
      console.error('Unable to load delivered projects', error);
      return null;
    }),
  ]);
  const cards = services.map(serviceCard);
  const url = makeUrl('/services');
  const collection = {
    '@type': 'CollectionPage',
    url, name: title, description,
    mainEntity: {
      '@type': 'ItemList',
      name: 'Axion Lights services',
      numberOfItems: cards.length,
      itemListElement: cards.map(({ name, slug }, index) => ({
        '@type': 'ListItem', position: index + 1, name,
        url: `${url}/${encodeURIComponent(slug)}`,
      })),
    },
  };

  return (
    <>
      <StructuredData nodes={[breadcrumbList({ name: 'Services', path: '/services' }), collection, ...faqNodes(servicesFaqs)]} />
      <ServicesClient serviceList={cards} projects={projects} servicesFaqs={servicesFaqs} />
    </>
  );
}
