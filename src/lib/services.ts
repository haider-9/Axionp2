
export type Service = {
  slug: string;
  name: string;
  shortDescription: string;
  description: string;
  image: string;
  imageAlt: string;
  cardImage?: string;
  mainImage?: string;
  mainHeading?: string;
  whatsappMessage?: string;
  status?: 'draft' | 'published';
  menuOrder?: number;
  seoTitle?: string;
  metaDescription?: string;
  socialImage?: string;
  oldSlugs?: string[];
  sections?: ServiceSection[];
  standardsOverride?: ServiceStandard[];
  whyChooseUsOverride?: { title: string; text: string }[];
  highlights: string[];
  process: { title: string; description: string }[];
  idealFor: string[];
  ctaLabel: string;
  /** CMS-managed fields (optional — seed data falls back to highlights/idealFor) */
  whatsIncluded?: string[];
  deliverables?: string[];
  targetSpaces?: string[];
  customSections?: { heading: string; points: string[] }[];
  faqs?: { question: string; answer: string }[];
  relatedProjects?: string[];
};

export type ServiceSectionType =
  | 'hero'
  | 'description'
  | 'standards'
  | 'designGuide'
  | 'process'
  | 'deliverables'
  | 'specifications'
  | 'whyChooseUs'
  | 'gallery'
  | 'projects'
  | 'relatedProducts'
  | 'faqs'
  | 'cta'
  | 'custom';

export type ServiceStandard = {
  icon: string;
  title: string;
  text: string;
};

export type ServiceSectionData = {
  intro?: string;
  text?: string;
  image?: string;
  imageAlt?: string;
  buttonText?: string;
  points?: string[];
  items?: { title: string; text: string; icon?: string }[];
  rows?: { label: string; value: string }[];
  photos?: { image: string; caption: string; alt: string }[];
  selectedSlugs?: string[];
  customHeading?: string;
  video?: string;
};

export type ServiceSection = {
  id: string;
  type: ServiceSectionType;
  heading: string;
  visible: boolean;
  data: ServiceSectionData;
};

export const services: Service[] = [
  {
    slug: 'mep-design',
    name: 'MEP Design & Material Planning',
    shortDescription:
      'Get a practical lighting and electrical plan with the right materials specified before work begins — so nothing is guessed on site.',
    description:
      'A good installation starts on paper. We plan lighting layouts, electrical points, and material requirements around your drawings and how the space will actually be used. The result is a clear scope: what goes where, which products fit the job, and what to procure — reducing rework, waste, and last-minute surprises during execution.',
    image: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=1600&q=75',
    imageAlt: 'Architectural plans and material planning for a lighting project',
    highlights: [
      'Lighting layouts planned around your floor plans and use-cases',
      'Material lists and specifications matched to the design',
      'Coordination of electrical points, drivers, and load requirements',
      'Clear scope that helps contractors and clients stay aligned',
    ],
    process: [
      { title: 'Share your drawings', description: 'Send us your floor plans, site photos, or a brief of the space and what you need.' },
      { title: 'We plan the layout', description: 'We map out fixture placement, circuits, and a material list suited to the project.' },
      { title: 'Build with confidence', description: 'You get a practical plan and product guidance ready for procurement and installation.' },
    ],
    idealFor: ['New builds', 'Renovations', 'Architects & consultants', 'Commercial fit-outs'],
    ctaLabel: 'Discuss your plan',
  },
  {
    slug: 'electrical-installation',
    name: 'Electrical Equipment Installation',
    shortDescription:
      'Safe, tidy installation of lighting fixtures and electrical equipment, handled by a team that pays attention to the finish.',
    description:
      'The right fixture only performs as well as it’s installed. Our team handles on-site fitting and electrical installation for residential and commercial projects, coordinating around ceilings, profiles, and wiring so everything works as intended. We focus on clean finishing, safe connections, and a result that looks as good as it performs.',
    image: 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=1600&q=75',
    imageAlt: 'Electrician installing lighting equipment on site',
    highlights: [
      'Professional fitting for indoor and outdoor lighting fixtures',
      'Safe wiring, driver placement, and connection checks',
      'Coordination with ceilings, profiles, and site conditions',
      'Neat handover with every fixture tested',
    ],
    process: [
      { title: 'Review the scope', description: 'Tell us what needs to be installed, the site location, and your timeline.' },
      { title: 'Site assessment', description: 'We confirm access, wiring needs, and any technical details before work starts.' },
      { title: 'Install & test', description: 'Our team installs, tests, and hands over a clean, working setup.' },
    ],
    idealFor: ['Homes & apartments', 'Offices', 'Shops & showrooms', 'New constructions'],
    ctaLabel: 'Book an installation',
  },
  {
    slug: 'facade-lighting',
    name: 'Facade Lighting',
    shortDescription:
      'Make your building stand out after dark with facade lighting that highlights architecture, depth, and character.',
    description:
      'Facade lighting shapes how a building is seen at night. We design and install exterior lighting that brings out architectural lines, textures, and entrances — from subtle wall washes to bold feature lighting. Every scheme is planned for the right beam angles, durability, and visual impact, so your property looks striking and feels welcoming after sunset.',
    image: 'https://images.unsplash.com/photo-1487958449943-2429e8be8625?auto=format&fit=crop&w=1600&q=75',
    imageAlt: 'Building facade illuminated with architectural lighting at night',
    highlights: [
      'Accent, wash, and graze effects tailored to the architecture',
      'Fixture selection built for outdoor weather conditions',
      'Placement planned for impact without glare or light spill',
      'Ideal for homes, plazas, and commercial buildings',
    ],
    process: [
      { title: 'Study the facade', description: 'Share photos or drawings of the building and the look you want to achieve.' },
      { title: 'Design the effect', description: 'We propose fixture types, positions, and beam angles to highlight the right features.' },
      { title: 'Install & aim', description: 'We fit and aim the fixtures on site to get the final look just right.' },
    ],
    idealFor: ['House exteriors', 'Commercial buildings', 'Plazas & retail fronts', 'Hotels & venues'],
    ctaLabel: 'Plan facade lighting',
  },
  {
    slug: 'linear-profile',
    name: 'Linear Profile Lighting',
    shortDescription:
      'Clean, modern lines of light for ceilings, walls, and joinery — designed, supplied, and fitted with a seamless finish.',
    description:
      'Linear profile lighting gives spaces a sharp, contemporary look. We supply and install aluminium and silicone profiles for recessed, surface, and suspended applications — in coves, ceilings, cabinetry, and feature lines. From choosing the right profile and diffuser to getting clean corners and even illumination, we handle the details that make the difference.',
    image: '/nab-academy.jpg',
    imageAlt: 'Commercial boardroom with recessed linear profile lighting installed by Axion Lights',
    highlights: [
      'Recessed, surface-mounted, and suspended profile options',
      'Even, dot-free illumination with the right diffuser and LED',
      'Custom lengths, corners, and joinery integration',
      'Neat installation for a seamless architectural finish',
    ],
    process: [
      { title: 'Choose the look', description: 'Tell us where you want the lines of light and the style you’re after.' },
      { title: 'Select & size', description: 'We match the profile, LED, and diffuser to the application and measurements.' },
      { title: 'Fit & finish', description: 'We install with clean joins and aligned lines for a polished result.' },
    ],
    idealFor: ['Living rooms & bedrooms', 'Kitchens & cabinetry', 'Offices & corridors', 'Retail interiors'],
    ctaLabel: 'Explore profile lighting',
  },
  {
    slug: 'staircase-lighting',
    name: 'Smart Staircase Lighting',
    shortDescription:
      'Motion-sensing staircase lighting that adds safety and a premium feel, lighting each step as you move.',
    description:
      'Smart staircase lighting combines safety with a standout visual effect. Using motion sensors and controllers, lights can follow you step by step as you go up or down — then fade off when not in use. We design the layout, supply the components, and install a system that’s reliable, energy-efficient, and impressive every time someone uses the stairs.',
    image: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1600&q=75',
    imageAlt: 'Modern staircase with integrated step lighting',
    highlights: [
      'Motion-activated step-by-step lighting sequences',
      'Safer stairs at night without leaving lights on',
      'Customisable sensors, brightness, and timing',
      'Clean integration into new or existing staircases',
    ],
    process: [
      { title: 'Plan the layout', description: 'We review your staircase type, step count, and wiring access.' },
      { title: 'Configure the system', description: 'We select the sensors, controller, and fixtures for the effect you want.' },
      { title: 'Install & program', description: 'We fit the lights and set up the motion sequence on site.' },
    ],
    idealFor: ['Duplex homes', 'Villas', 'Commercial stairwells', 'Feature staircases'],
    ctaLabel: 'Get a staircase quote',
  },
  {
    slug: 'stretch-fabric',
    name: 'Stretch Fabric Ceilings',
    shortDescription:
      'Transform ceilings with stretch fabric systems that hide services, diffuse light evenly, and create a striking feature.',
    description:
      'Stretch fabric ceilings give you a flawless, modern ceiling finish with built-in lighting possibilities. They’re ideal for hiding wiring and imperfections while creating smooth, evenly lit surfaces — from soft ambient panels to dramatic feature ceilings. We handle the design, supply, and installation for a taut, clean result that elevates the whole room.',
    image: '/pics/hospitality_project.webp',
    imageAlt: 'Warm lounge interior with a diffused stretch fabric ceiling panel',
    highlights: [
      'Smooth, seamless ceiling finish with hidden services',
      'Works beautifully with backlit and diffused lighting',
      'Custom shapes, sizes, and printed options available',
      'Fast installation with minimal mess on site',
    ],
    process: [
      { title: 'Measure & design', description: 'We assess the space and plan the ceiling shape, lighting, and finish.' },
      { title: 'Fabricate the system', description: 'The frame and fabric are prepared to fit your ceiling precisely.' },
      { title: 'Install on site', description: 'We fit the system and integrate the lighting for a clean final look.' },
    ],
    idealFor: ['Showrooms', 'Offices & lobbies', 'Home theatres', 'Feature ceilings'],
    ctaLabel: 'Discuss stretch ceilings',
  },
  {
    slug: 'fiber-optic',
    name: 'Fiber Optic Lighting',
    shortDescription:
      'Create star ceilings and delicate lighting effects with fiber optics — safe, low-heat, and made to mesmerize.',
    description:
      'Fiber optic lighting lets you create effects that conventional fixtures can’t — from starry night ceilings to subtle accent points in tight or sensitive areas. Because the light source is remote, the fibers themselves carry no heat or electricity, making them safe and versatile. We design and install custom fiber optic setups that turn ceilings and features into something people remember.',
    image: '/pics/sd.jpg',
    imageAlt: 'Bedroom ceiling illuminated with a fiber optic star field',
    highlights: [
      'Star ceilings and custom twinkle effects',
      'No heat or electricity at the light point — safe and flexible',
      'Great for cinemas, bedrooms, and feature areas',
      'Custom layouts designed for your ceiling or feature',
    ],
    process: [
      { title: 'Imagine the effect', description: 'Share the space and the look you want — subtle sparkle or a full star field.' },
      { title: 'Design the layout', description: 'We plan the fiber density, pattern, and light source placement.' },
      { title: 'Install & tune', description: 'We fit the fibers and tune the effect for the right ambience.' },
    ],
    idealFor: ['Home theatres', 'Bedrooms & kids rooms', 'Lounges & restaurants', 'Feature ceilings'],
    ctaLabel: 'Create a star ceiling',
  },
  {
    slug: 'indoor',
    name: 'Indoor Lighting',
    shortDescription:
      'Layered indoor lighting that makes homes and workplaces feel comfortable, functional, and beautifully lit.',
    description:
      'Indoor lighting should do more than brighten a room — it should make the space feel right. We help you plan and supply lighting for living areas, kitchens, bedrooms, offices, and commercial interiors, balancing ambient, task, and accent layers. The goal is comfortable, good-looking light with the right fixtures for each space.',
    image: '/fancy.jpeg',
    imageAlt: 'Modern dining and living room with layered chandelier and cove lighting',
    highlights: [
      'Ambient, task, and accent lighting planned together',
      'Fixture selection for comfort, glare control, and style',
      'Solutions for homes, offices, and commercial interiors',
      'Energy-efficient LED options across the range',
    ],
    process: [
      { title: 'Tell us about the space', description: 'Share photos, plans, or a description of the rooms you want to light.' },
      { title: 'Get recommendations', description: 'We suggest fixtures and placement that suit each area and its purpose.' },
      { title: 'Supply & support', description: 'We help you source the right products and support the installation.' },
    ],
    idealFor: ['Living rooms & kitchens', 'Bedrooms', 'Offices', 'Retail interiors'],
    ctaLabel: 'Plan indoor lighting',
  },
  {
    slug: 'outdoor',
    name: 'Outdoor Lighting',
    shortDescription:
      'Durable outdoor lighting for gardens, pathways, and open areas — built for safety, ambience, and Pakistan’s conditions.',
    description:
      'Outdoor lighting extends how you use your space after dark. We design and supply lighting for gardens, pathways, driveways, terraces, and boundaries — combining safety with atmosphere. Our recommendations focus on durable, weather-ready fixtures and thoughtful placement so your outdoors look inviting without harsh glare or wasted light.',
    image: '/collection-3.jpg',
    imageAlt: 'Garden stone pathway lit by outdoor bollard fixtures at dusk',
    highlights: [
      'Garden, pathway, boundary, and terrace lighting',
      'Weather-ready fixtures suited to local conditions',
      'Layouts that balance safety, ambience, and efficiency',
      'Options from subtle accents to bright functional lighting',
    ],
    process: [
      { title: 'Walk the area', description: 'Share photos or a site visit so we understand the outdoor layout and features.' },
      { title: 'Plan the lighting', description: 'We propose fixture types and positions for safety and the right mood.' },
      { title: 'Supply & install', description: 'We provide the fixtures and support installation for a lasting result.' },
    ],
    idealFor: ['Gardens & lawns', 'Driveways & paths', 'Terraces & rooftops', 'Boundary walls'],
    ctaLabel: 'Plan outdoor lighting',
  },
  {
    slug: 'custom',
    name: 'Custom Lighting Plans',
    shortDescription:
      'Have something specific in mind? We’ll shape a lighting plan around your project, your taste, and your budget.',
    description:
      'Not every project fits a standard package. If you have a unique space, a specific concept, or a mix of requirements, we’ll work with you to build a custom lighting plan. From one-off feature pieces to full-project coordination, we bring product knowledge and practical experience to help you land the exact result you’re after.',
    image: '/office.webp',
    imageAlt: 'Custom commercial workspace lighting layout',
    highlights: [
      'Tailored recommendations for unique spaces and concepts',
      'Mix-and-match solutions across products and services',
      'Budget-aware options without compromising the look',
      'One point of contact from idea to delivery',
    ],
    process: [
      { title: 'Share your idea', description: 'Tell us what you’re imagining, the space, and any constraints or budget.' },
      { title: 'Shape the plan', description: 'We turn the idea into a practical plan with product and layout recommendations.' },
      { title: 'Deliver the result', description: 'We supply, coordinate, and support installation to bring it to life.' },
    ],
    idealFor: ['Unique interiors', 'Feature installations', 'Mixed-scope projects', 'Design-led clients'],
    ctaLabel: 'Start a custom plan',
  },
  {
    slug: 'maintenance',
    name: 'Maintenance & Repair',
    shortDescription:
      'Keep your lighting performing at its best with troubleshooting, repairs, and ongoing maintenance support.',
    description:
      'Lighting systems need care to stay reliable. We offer maintenance and repair support for installed lighting — from diagnosing faults and replacing failed components to upgrading older setups. Whether it’s a single fixture or a full site, we help you get things back to working order quickly and safely.',
    image: 'https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?auto=format&fit=crop&w=1600&q=75',
    imageAlt: 'Technician performing maintenance on lighting equipment',
    highlights: [
      'Fault finding and troubleshooting for lighting systems',
      'Replacement of failed drivers, strips, and fixtures',
      'Support for upgrades and retrofits of older installations',
      'On-site visits for residential and commercial projects',
    ],
    process: [
      { title: 'Report the issue', description: 'Message us with what’s wrong, where the site is, and any photos or details.' },
      { title: 'Diagnose the fault', description: 'We assess the problem and recommend the most practical fix.' },
      { title: 'Repair & restore', description: 'We repair or replace the faulty parts and confirm everything is working.' },
    ],
    idealFor: ['Existing installations', 'Commercial sites', 'Property managers', 'Post-warranty support'],
    ctaLabel: 'Request maintenance',
  },
];

export type ServiceItem = Service;

export const defaultServices: ServiceItem[] = services;

export function slugifyServiceName(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function getServiceBySlug(slug: string, list: ServiceItem[] = services) {
  return list.find((service) => service.slug === slug);
}

export function getAllServiceSlugs(list: ServiceItem[] = services) {
  return list.map((service) => service.slug);
}
