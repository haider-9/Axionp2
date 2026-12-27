
export type Service = {
  slug: string;
  name: string;
  shortDescription: string;
  description: string;
  image: string;
  imageAlt: string;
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
  revision?: string;
  updatedAt?: string;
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
  | 'teamQuote'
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
  secondaryButtonText?: string;
  secondaryButtonHref?: string;
  quote?: string;
  attribution?: string;
  points?: string[];
  items?: { title: string; text: string; icon?: string; image?: string; imageAlt?: string }[];
  rows?: { label: string; value: string }[];
  photos?: { image: string; caption: string; alt: string }[];
  selectedSlugs?: string[];
  projectCards?: { id: string; title: string; text: string; href: string; image: string; imageAlt: string }[];
  projectOverrides?: { slug: string; title: string; text: string; image: string; imageAlt: string }[];
  productNames?: { slug: string; name: string }[];
  customProducts?: { id: string; name: string; href: string }[];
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

const serviceCatalog: Service[] = [
  {
    slug: 'mep-design',
    seoTitle: 'MEP Design & Material Planning in Pakistan | Axion Lights',
    metaDescription: 'Plan lighting layouts, electrical points and material quantities before construction. Get a project-specific MEP design and supply plan from Axion Lights.',
    name: 'MEP Design & Material Planning',
    shortDescription:
      'Get a lighting and electrical plan with the right materials specified before work begins.',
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
    seoTitle: 'Facade Lighting Design & Installation | Axion Lights Pakistan',
    metaDescription: 'Plan exterior lighting for homes, hotels and commercial buildings in Pakistan. Axion designs, installs and aims fixtures to highlight your facade after dark.',
    name: 'Facade Lighting',
    mainHeading: 'Facade Lighting Installation',
    shortDescription:
      'Make your building stand out after dark with facade lighting that highlights architecture, depth, and character.',
    description:
      'Facade lighting shapes how a building is seen at night. We design and install exterior lighting that brings out architectural lines, textures, and entrances — from subtle wall washes to bold feature lighting. Every scheme is planned for the right beam angles, durability, and visual impact, so your property looks striking and feels welcoming after sunset.',
    image: '/services/facade-light-installation.jpg',
    imageAlt: 'Building facade illuminated with architectural lighting at night',
    highlights: [
      'Accent, wash, and graze effects tailored to the architecture',
      'Fixture selection built for outdoor weather conditions',
      'Placement planned for impact without glare or light spill',
      'Ideal for homes, plazas, and commercial buildings',
    ],
    process: [
      { title: 'Architectural survey & lux simulation', description: 'We review elevations, surface finishes, and surrounding light to plan beam angles and fixture positions.' },
      { title: 'Nighttime mockup & aim adjustment', description: 'A sample installation can be reviewed after dark so light distribution, glare, and colour can be tuned before full rollout.' },
      { title: 'Concealed wiring & infrastructure', description: 'Cable routes are coordinated with architectural details to keep the daytime appearance clean.' },
      { title: 'Fixture mounting & sealing', description: 'Fixtures are secured to suitable surfaces and sealed for their installation environment.' },
      { title: 'Control programming', description: 'The selected controls are configured for the agreed scenes and operating schedule.' },
      { title: 'Commissioning & handover', description: 'The system is tested, aimed, and handed over with operating guidance.' },
    ],
    idealFor: ['House exteriors', 'Commercial buildings', 'Plazas & retail fronts', 'Hotels & venues'],
    ctaLabel: 'Plan facade lighting',
  },
  {
    slug: 'linear-profile',
    seoTitle: 'Linear Profile Lighting in Pakistan | Axion Lights',
    metaDescription: 'Choose recessed, surface-mounted or suspended LED profiles for ceilings, walls and cabinetry. Get a design and installation quote from Axion Lights.',
    name: 'Linear Profile Lighting',
    shortDescription:
      'Clean, modern lines of light for ceilings, walls, and joinery — designed, supplied, and fitted with a seamless finish.',
    description:
      'Linear profile lighting gives spaces a sharp, contemporary look. We supply and install aluminium and silicone profiles for recessed, surface, and suspended applications — in coves, ceilings, cabinetry, and feature lines. From choosing the right profile and diffuser to getting clean corners and even illumination, we handle the details that make the difference.',
    image: '/services/linear-profile-lighting-installation.png',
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
    seoTitle: 'Stretch Fabric Ceiling Lighting | Axion Lights Pakistan',
    metaDescription: 'Explore backlit stretch fabric ceilings, printed panels and custom shapes. Axion designs and installs evenly lit ceilings for homes and businesses in Pakistan.',
    name: 'Stretch Fabric Lighting',
    shortDescription:
      'Transform ceilings with stretch fabric systems that hide services, diffuse light evenly, and create a striking feature.',
    description:
      'Stretch fabric ceilings give you a flawless, modern ceiling finish with built-in lighting possibilities. They’re ideal for hiding wiring and imperfections while creating smooth, evenly lit surfaces — from soft ambient panels to dramatic feature ceilings. We handle the design, supply, and installation for a taut, clean result that elevates the whole room.',
    image: '/services/stretch-fabric-light-installation.png',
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
    slug: 'one-piece-themed-lighting',
    seoTitle: 'One Piece-Inspired Room Lighting | Axion Lights Pakistan',
    metaDescription: 'Plan custom lighting for a gaming room, home theatre or collection. Axion designs LED accents, display lighting and controls around your own artwork.',
    name: 'One Piece-Inspired Themed Lighting',
    mainHeading: 'Build a world of light around your story',
    shortDescription:
      'A custom anime-inspired lighting concept for collectors, home theatres, gaming rooms, and themed venues.',
    description:
      'Turn a favorite story into an immersive room with carefully layered lighting. Axion plans the ambient glow, display accents, scene controls, and installation details around your space and the artwork or collectibles you provide. We work with customer-supplied assets only; artwork, logos, and character imagery must be supplied with the appropriate usage rights.',
    image: '',
    imageAlt: 'Custom anime-inspired themed lighting installation',
    highlights: [
      'Room-specific lighting concept built around your collection and layout',
      'Ambient, accent, and display lighting planned as one coordinated scene',
      'LED strips, profiles, spotlights, and controls selected for the installation',
      'Artwork and branded imagery supplied by the customer with usage rights',
    ],
    process: [
      { title: 'Share the space and story', description: 'Send room dimensions, photos, display plans, and the atmosphere you want to create.' },
      { title: 'Map the lighting zones', description: 'We plan ambient, display, and feature lighting around furniture, screens, and collectibles.' },
      { title: 'Choose the visual palette', description: 'Set colour, brightness, and scene transitions to complement your customer-supplied artwork.' },
      { title: 'Plan power and controls', description: 'Coordinate drivers, wiring routes, switching, and controller access before installation.' },
      { title: 'Install and program', description: 'Fit the selected fixtures, aim display lighting, and configure the agreed scenes.' },
      { title: 'Review the finished room', description: 'Test the scenes in the space and hand over clear operating guidance.' },
    ],
    idealFor: ['Collector rooms', 'Home theatres', 'Gaming rooms', 'Themed cafes and retail displays'],
    ctaLabel: 'Plan a themed room',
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

type ServiceStarterContent = {
  processIntro: string;
  processImage?: string;
  processImageAlt?: string;
  designIntro: string;
  designItems: { title: string; text: string }[];
  specifications: { label: string; value: string }[];
  galleryCaption: string;
  quote: string;
  faqs: { question: string; answer: string }[];
  customSection?: { heading: string; text: string };
};

const starterContent: Record<string, ServiceStarterContent> = {
  'mep-design': {
    processIntro: 'We coordinate the lighting intent, electrical layout, and material schedule before installation begins.',
    designIntro: 'Set the visual goals and site constraints before equipment is specified.',
    designItems: [
      { title: 'Lighting layers', text: 'Separate ambient, task, and accent lighting so each area has a clear purpose.' },
      { title: 'Circuit planning', text: 'Coordinate switching and dimming with room use and the electrical layout.' },
      { title: 'Product schedule', text: 'Match fixtures, drivers, and controls to the drawings and installation conditions.' },
    ],
    specifications: [
      { label: 'Plan inputs', value: 'Architectural drawings, reflected ceiling plans, and site requirements' },
      { label: 'Lighting layers', value: 'Ambient, task, and accent, coordinated by area' },
      { label: 'Electrical coordination', value: 'Fixture points, switching, drivers, and control zones' },
      { label: 'Deliverables', value: 'Lighting layout and material schedule' },
    ],
    galleryCaption: 'Lighting plan and material coordination',
    quote: 'Good lighting work starts with a plan everyone can build from.',
    faqs: [
      { question: 'What should I share before planning starts?', answer: 'Share the latest floor plans, reflected ceiling plans, room uses, and any fixture preferences or project constraints.' },
      { question: 'Can the plan include material quantities?', answer: 'Yes. The schedule can list the fixtures and related components selected for the agreed scope.' },
      { question: 'Can you coordinate with an existing design team?', answer: 'Yes. The lighting plan can be coordinated with the architect, consultant, and electrical contractor.' },
    ],
  },
  'linear-profile': {
    processIntro: 'We select the profile, diffuser, and LED as one system, then plan the details for a clean fit.',
    designIntro: 'Plan the visible light line and the concealed profile details together.',
    designItems: [
      { title: 'Mounting method', text: 'Choose recessed, surface-mounted, or suspended installation to suit the ceiling or joinery.' },
      { title: 'Diffuser and output', text: 'Match the diffuser and LED output to the desired appearance and working light level.' },
      { title: 'Corners and joins', text: 'Set lengths, corners, and driver access before the profile is cut and installed.' },
    ],
    specifications: [
      { label: 'Profile types', value: 'Recessed, surface-mounted, and suspended' },
      { label: 'Diffusers', value: 'Selected for the required light spread and appearance' },
      { label: 'LED selection', value: 'Matched to output, colour temperature, and application' },
      { label: 'Custom details', value: 'Lengths, corners, joins, and driver access planned per project' },
    ],
    galleryCaption: 'Linear profile lighting installation',
    quote: 'A clean line of light depends on the details you cannot see.',
    faqs: [
      { question: 'Can linear profiles be recessed into an existing ceiling?', answer: 'Often, yes. Feasibility depends on ceiling construction, available depth, and access for wiring and drivers.' },
      { question: 'How do you avoid visible bright dots?', answer: 'The LED spacing, diffuser, and viewing distance are selected together for an even appearance.' },
      { question: 'Can profiles turn corners?', answer: 'Yes. Corners and joins are planned with the layout so the finished light line stays aligned.' },
    ],
  },
  'stretch-fabric': {
    processIntro: 'We plan the frame, fabric, lighting depth, and access before the ceiling is fabricated.',
    designIntro: 'Set the fabric finish and lighting arrangement together for an even, serviceable ceiling.',
    designItems: [
      { title: 'Depth', text: 'Allow the required space between the light source and fabric for the selected system.' },
      { title: 'Brightness', text: 'Choose output for the room and fabric; review a sample where an even glow is critical.' },
      { title: 'Spot lights', text: 'Fix every position early and provide suitable support independent of the fabric.' },
      { title: 'Driver access', text: 'Keep power supplies reachable for inspection and replacement.' },
    ],
    specifications: [
      { label: 'Fabric finishes', value: 'Translucent, matte, satin, and printed options' },
      { label: 'Light sources', value: 'LED strips, COB spots, and fibre optic, subject to the design' },
      { label: 'Colour temperature', value: 'Selected to suit the room and intended atmosphere' },
      { label: 'Backlighting depth', value: 'Set according to the fabric and selected light source' },
      { label: 'Service access', value: 'Driver and wiring access planned before installation' },
    ],
    galleryCaption: 'Stretch fabric ceiling with integrated lighting',
    quote: 'A smooth ceiling comes from planning the light, fabric, and access as one system.',
    faqs: [
      { question: 'How much ceiling height will I lose?', answer: 'The required depth depends on the frame and lighting design. A backlit ceiling commonly needs around 15–20 cm for an even glow.' },
      { question: 'Can spot lights be added later?', answer: 'It is best to locate them before installation so each fitting can have suitable support and access.' },
      { question: 'Can the fabric be printed?', answer: 'Printed finishes are available when the chosen fabric and image resolution suit the project.' },
    ],
  },
  'facade-lighting': {
    processIntro: 'We take the facade from survey and lighting mockup through installation, programming, and handover.',
    designIntro: 'Plan for the building by day and the lighting effect after dark.',
    designItems: [
      { title: 'Beam and placement', text: 'Choose fixture positions and beam angles to reveal architectural lines without unwanted glare.' },
      { title: 'Weather exposure', text: 'Select fixtures and cable routes to suit the mounting surface and outdoor conditions.' },
      { title: 'Controls and scenes', text: 'Agree on switching, dimming, and scene requirements before equipment is installed.' },
    ],
    specifications: [
      { label: 'Lighting effects', value: 'Wall wash, grazing, and architectural accent' },
      { label: 'Fixture selection', value: 'Matched to facade material, beam angle, and exposure' },
      { label: 'Wiring routes', value: 'Coordinated with recesses and available access' },
      { label: 'Controls', value: 'Switching or scene control based on project requirements' },
    ],
    galleryCaption: 'Facade lighting after dark',
    quote: 'A facade lighting design is only as good as its survival through a Lahore smog season or a Karachi monsoon.',
    faqs: [
      { question: 'Can you show a lighting mockup before full installation?', answer: 'A sample section can be planned for review after dark to check beam spread, glare, and the intended appearance.' },
      { question: 'How do you keep wiring out of sight?', answer: 'Cable routes are coordinated with architectural recesses and mounting details wherever the site allows.' },
      { question: 'Can the lights run on scheduled scenes?', answer: 'Control options can be included in the design and programmed to match the agreed operating schedule.' },
    ],
  },
  'one-piece-themed-lighting': {
    processIntro: 'From the first room sketch to a programmed scene, every lighting choice is planned around the space and customer-supplied artwork.',
    processImage: '',
    processImageAlt: 'Customer-provided image for a themed lighting project',
    designIntro: 'Plan atmosphere, displays, controls, and licensed artwork as one room experience.',
    designItems: [
      { title: 'Story-led lighting zones', text: 'Separate ambient, display, and screen lighting so the room feels immersive without competing with what is on screen.' },
      { title: 'Display and collection lighting', text: 'Use controlled accent light to reveal figures, models, and collectibles while managing glare and reflections.' },
      { title: 'Colour and scene planning', text: 'Choose a coordinated palette and scene transitions that work for everyday use, viewing, and hosting.' },
      { title: 'Artwork and rights', text: 'The client supplies artwork and branded materials and confirms they have permission for the intended display.' },
    ],
    specifications: [
      { label: 'Lighting layers', value: 'Ambient, accent, display, and task lighting planned by zone' },
      { label: 'Fixture options', value: 'LED strips, linear profiles, spotlights, and display accents' },
      { label: 'Controls', value: 'Switching, dimming, or scene control based on the selected system' },
      { label: 'Colour', value: 'Static colour or compatible tunable/RGB fixtures, subject to the design' },
      { label: 'Artwork', value: 'Customer-supplied assets with usage rights confirmed by the customer' },
    ],
    galleryCaption: 'Anime-inspired collector room lighting concept',
    quote: 'A themed room feels complete when the light brings every display into the same story.',
    faqs: [
      { question: 'Can the lighting match my One Piece collection?', answer: 'Yes. We can plan lighting around your collection, room layout, and the colours you want to emphasize.' },
      { question: 'Can Axion provide character art or logos?', answer: 'No. The customer must provide artwork and branded assets and confirm the necessary usage rights.' },
      { question: 'Can scenes be changed for watching, gaming, and display?', answer: 'Compatible controls can be configured with separate scenes for different uses of the room.' },
      { question: 'Can this be added to an existing room?', answer: 'Often, yes. Feasibility depends on existing wiring, mounting surfaces, power access, and the requested fixtures.' },
      { question: 'Do I need to choose fixtures before the consultation?', answer: 'No. Share the space, collection, and goals first; fixture options can be planned after the initial review.' },
    ],
    customSection: {
      heading: 'Customer-provided artwork and display pieces',
      text: 'Bring the collection, licensed artwork, and room references that define your concept. We will plan the lighting installation around those materials, but do not reproduce or supply copyrighted artwork.',
    },
  },
};

const serviceStandards: Record<string, ServiceStandard[]> = {
  'mep-design': [
    { icon: 'Ruler', title: 'Drawing-led layouts', text: 'Fixture locations are coordinated with architectural and reflected ceiling plans.' },
    { icon: 'Lightbulb', title: 'Layered lighting', text: 'Ambient, task, and accent lighting are planned for how each space is used.' },
    { icon: 'Check', title: 'Coordinated schedules', text: 'Fixtures, drivers, and controls are listed against the agreed design.' },
    { icon: 'UsersRound', title: 'Team coordination', text: 'Recommendations are prepared for review with the client and project team.' },
  ],
  'linear-profile': [
    { icon: 'Ruler', title: 'Measured runs', text: 'Lengths, corners, and joins are checked against the installed surfaces.' },
    { icon: 'Lightbulb', title: 'Even output', text: 'LED and diffuser combinations are selected to suit the intended light line.' },
    { icon: 'ShieldCheck', title: 'Suitable profiles', text: 'Profile materials and mounting methods are matched to the application.' },
    { icon: 'Check', title: 'Clean finishing', text: 'Alignment and joins are checked as part of the final installation.' },
  ],
  'stretch-fabric': [
    { icon: 'Ruler', title: 'Room-specific sizing', text: 'Frames and fabric are measured for the actual ceiling geometry.' },
    { icon: 'Lightbulb', title: 'Diffused illumination', text: 'Light source spacing and depth are planned for an even appearance.' },
    { icon: 'ShieldCheck', title: 'Supported fittings', text: 'Spotlights and accessories receive suitable independent support.' },
    { icon: 'Check', title: 'Service access', text: 'Drivers and electrical components remain accessible for maintenance.' },
  ],
  'facade-lighting': [
    { icon: 'Lightbulb', title: 'Purposeful aiming', text: 'Beam angles are planned to highlight the architecture and manage glare.' },
    { icon: 'ShieldCheck', title: 'Outdoor suitability', text: 'Fixtures and connections are selected for their installed environment.' },
    { icon: 'Ruler', title: 'Site coordination', text: 'Mounting positions and cable routes are reviewed against facade details.' },
    { icon: 'Check', title: 'Tested handover', text: 'Aiming, controls, and operation are checked before handover.' },
  ],
  'one-piece-themed-lighting': [
    { icon: 'Lightbulb', title: 'Balanced light layers', text: 'Ambient, display, and task light are coordinated so the room stays comfortable.' },
    { icon: 'ShieldCheck', title: 'Safe installation', text: 'Power supplies, wiring, and fixtures are selected and installed for the space.' },
    { icon: 'Ruler', title: 'Measured display zones', text: 'Shelves, screens, and feature areas are laid out before fixtures are positioned.' },
    { icon: 'Check', title: 'Tested scenes', text: 'Every agreed lighting scene is tested and explained at handover.' },
  ],
};

const serviceReasons: Record<string, { title: string; text: string }[]> = {
  'mep-design': [
    { title: 'Fewer site assumptions', text: 'A coordinated plan gives installers a clear reference before work starts.' },
    { title: 'Practical product choices', text: 'Recommendations account for room use, layout, and available materials.' },
    { title: 'Clear scope', text: 'Drawings and schedules help the client and project team stay aligned.' },
  ],
  'linear-profile': [
    { title: 'One coordinated system', text: 'Profile, LED, diffuser, and driver are considered together.' },
    { title: 'Consistent light lines', text: 'Spacing and joins are planned to keep the finished run visually clean.' },
    { title: 'Careful installation', text: 'Mounting and finishing details are checked at the site.' },
  ],
  'stretch-fabric': [
    { title: 'Designed around the room', text: 'The frame, finish, and light arrangement are measured for the space.' },
    { title: 'Lighting planned early', text: 'Backlighting and spotlight positions are considered before fabrication.' },
    { title: 'Maintainable system', text: 'Access and support details are planned alongside the finished ceiling.' },
  ],
  'facade-lighting': [
    { title: 'Architecture first', text: 'The lighting plan responds to the building’s materials and shape.' },
    { title: 'Balanced night appearance', text: 'Fixture placement considers beam spread, glare, and surrounding light.' },
    { title: 'From design to handover', text: 'Survey, installation, aiming, and controls are coordinated as one service.' },
  ],
  'one-piece-themed-lighting': [
    { title: 'Built around your collection', text: 'The layout responds to the room, display pieces, and how you use the space.' },
    { title: 'Immersive without excess glare', text: 'Scene and fixture choices keep screens comfortable and collectibles visible.' },
    { title: 'One coordinated installation', text: 'Design, fixture selection, controls, and handover stay connected.' },
  ],
};

const relatedProjectSlugs: Record<string, string[]> = {
  'mep-design': [
    'corporate-office-lighting-design-installation-for-mari-petroleum-mpl-meezan-tower',
    'complete-lighting-design-installation-for-romi-plaza-askari-rawalpindi',
  ],
  'linear-profile': [
    'corporate-office-lighting-design-installation-for-mari-petroleum-mpl-meezan-tower',
    'ceiling-lighting-project-for-heaven-3d-interiors',
  ],
  'stretch-fabric': [
    'ceiling-lighting-project-for-heaven-3d-interiors',
    'dynamic-rgb-lighting-installation-for-movenpick-hotel-night-club-centaurus-mall-islamabad',
  ],
  'facade-lighting': [
    'supply-of-outdoor-lighting-solutions-for-president-house-islamabad',
    'complete-lighting-design-installation-for-romi-plaza-askari-rawalpindi',
  ],
  'one-piece-themed-lighting': [
    'dynamic-rgb-lighting-installation-for-movenpick-hotel-night-club-centaurus-mall-islamabad',
    'ceiling-lighting-project-for-heaven-3d-interiors',
  ],
};

const relatedProductSlugs: Record<string, string[]> = {
  'mep-design': [
    'led-linear-hanging-bar-light-30w-architectural-recessed-pendant-ceiling-lamp',
    'recessed-cob-led-downlight-12w-energy-efficient-aluminum-ceiling-light',
  ],
  'linear-profile': [
    '20x20mm-silicone-tube-profile-for-durable-led-channels',
    'led-linear-hanging-bar-light-30w-architectural-recessed-pendant-ceiling-lamp',
  ],
  'stretch-fabric': [
    'customized-printed-stretch-ceiling-fabric-send-design-via-whatsapp',
    'premium-white-stretch-ceiling-fabric-accessories-also-available',
  ],
  'facade-lighting': [
    'led-beam-spot-light-10w-accent-exterior-display-lighting',
    'ip67-motion-sensor-flood-light-3k-4k-6k-outdoor-security-use',
  ],
  'one-piece-themed-lighting': [
    'customized-printed-stretch-ceiling-fabric-send-design-via-whatsapp',
    '20x20mm-silicone-tube-profile-for-durable-led-channels',
  ],
};

function buildServiceSections(service: Service, content: ServiceStarterContent): ServiceSection[] {
  const image = service.cardImage || service.mainImage || service.image;
  return [
    { id: `${service.slug}-hero`, type: 'hero', heading: service.mainHeading || service.name, visible: true, data: { buttonText: service.ctaLabel } },
    { id: `${service.slug}-description`, type: 'description', heading: `${service.name} overview`, visible: true, data: { text: service.description } },
    { id: `${service.slug}-standards`, type: 'standards', heading: `${service.name} standards`, visible: true, data: {} },
    { id: `${service.slug}-deliverables`, type: 'deliverables', heading: 'What is included', visible: true, data: { points: service.highlights } },
    { id: `${service.slug}-process`, type: 'process', heading: `Our ${service.name} Process`, visible: true, data: { intro: content.processIntro, image: content.processImage || '', imageAlt: content.processImageAlt || service.imageAlt, items: service.process.map((step) => ({ title: step.title, text: step.description })) } },
    { id: `${service.slug}-design-guide`, type: 'designGuide', heading: 'Design guide', visible: true, data: { intro: content.designIntro, image, imageAlt: service.imageAlt, items: content.designItems } },
    { id: `${service.slug}-specifications`, type: 'specifications', heading: 'Specifications', visible: true, data: { rows: content.specifications } },
    { id: `${service.slug}-why-choose-us`, type: 'whyChooseUs', heading: `Why choose Axion for ${service.name.toLowerCase()}`, visible: true, data: {} },
    { id: `${service.slug}-gallery`, type: 'gallery', heading: service.slug === 'stretch-fabric' ? 'Ceiling styles' : `${service.name} gallery`, visible: true, data: { photos: [{ image, caption: content.galleryCaption, alt: service.imageAlt }] } },
    { id: `${service.slug}-projects`, type: 'projects', heading: 'Related projects', visible: true, data: { selectedSlugs: relatedProjectSlugs[service.slug] } },
    { id: `${service.slug}-related-products`, type: 'relatedProducts', heading: 'Related products', visible: true, data: { selectedSlugs: relatedProductSlugs[service.slug] } },
    { id: `${service.slug}-team-quote`, type: 'teamQuote', heading: 'Team quote', visible: true, data: { quote: content.quote, attribution: 'Axion Design & Technical Team' } },
    { id: `${service.slug}-faqs`, type: 'faqs', heading: 'Frequently asked questions', visible: true, data: { items: content.faqs.map((faq) => ({ title: faq.question, text: faq.answer })) } },
    { id: `${service.slug}-cta`, type: 'cta', heading: `Plan your ${service.name} project`, visible: true, data: { text: `Share your ${service.name.toLowerCase()} requirements and our team will help plan the next step.` } },
    ...(content.customSection ? [{ id: `${service.slug}-custom`, type: 'custom' as const, heading: content.customSection.heading, visible: true, data: { text: content.customSection.text } }] : []),
  ];
}

const activeServiceSlugs = new Set(['linear-profile', 'mep-design', 'stretch-fabric', 'facade-lighting', 'one-piece-themed-lighting']);
export const services: Service[] = serviceCatalog
  .filter((service) => activeServiceSlugs.has(service.slug))
  .map((service, index) => {
    const updatedService = service.slug === 'stretch-fabric'
      ? { ...service, name: 'Stretch Fabric Lighting', mainHeading: 'Stretch Fabric Lighting' }
      : service;
    return {
      ...updatedService,
      menuOrder: (index + 1) * 10,
      standardsOverride: serviceStandards[service.slug],
      whyChooseUsOverride: serviceReasons[service.slug],
      sections: buildServiceSections(updatedService, starterContent[service.slug]),
    };
  });

export type ServiceItem = Service;

export const defaultServices: ServiceItem[] = services;

export function isIndexableService(service: ServiceItem) {
  return service.status !== 'draft' && (!service.sections || service.sections.some(section => section.visible));
}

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
