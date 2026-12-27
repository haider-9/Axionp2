import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import ts from 'typescript';

const require = createRequire(import.meta.url);

// Keep the Next runtime, database and upload provider out of local regression tests.
function load(file, mocks = {}) {
  const { outputText } = ts.transpileModule(readFileSync(new URL('../src/' + file, import.meta.url), 'utf8'), {
    fileName: file,
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022,
      jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true },
  });
  const exports = {};
  const resolve = id => {
    if (Object.hasOwn(mocks, id)) return mocks[id];
    if (['react/jsx-runtime', 'react', 'sharp', 'zod', 'node:crypto'].includes(id)) return require(id);
    throw Error('Missing fixture for ' + id);
  };
  new Function('exports', 'require', outputText)(exports, resolve);
  return exports;
}

const services = load('lib/services.ts');
const media = load('lib/serviceMedia.ts');
const cache = { unstable_cache: fn => fn, revalidateTag() {}, revalidatePath() {} };
const payload = load('lib/servicesPayload.ts', {
  'next/cache': cache, '@/lib/services': services, '@/lib/serviceMedia': media,
});
const { parseServicePayload } = payload;
const db = {
  'next/cache': cache, '@/lib/services': services, '@/lib/db': async () => {},
  '@/models/Service': {}, '@/models/Project': {}, '@/models/Products': {},
  '@/features/catalog/pricing': {},
};
const server = load('lib/servicesServer.ts', db);
const { publicService, mergeServices } = server;
const first = services.defaultServices[0];

test('bundled services can be edited without losing any sections or team quotes', () => {
  for (const service of mergeServices([])) {
    const result = parseServicePayload(service);
    assert.equal(result.status, 'published');
    assert.deepEqual(result.sections.map(s => s.type), service.sections.map(s => s.type));
    const quote = result.sections.find(s => s.type === 'teamQuote');
    assert.ok(quote.data.quote && quote.data.attribution);
  }
});

test('new services default to drafts, preserve hero links, and report invalid input without truncation', () => {
  const data = { secondaryButtonText: 'Contact', secondaryButtonHref: '/contact' };
  const base = { name: 'Lighting', sections: [{ type: 'hero', id: 'hero', data }] };
  const parsed = parseServicePayload(base);
  assert.equal(parsed.status, 'draft');
  assert.equal(parsed.sections[0].data.secondaryButtonHref, '/contact');
  assert.equal(parsed.sections[0].data.secondaryButtonText, 'Contact');
  for (const patch of [{ status: 'typo' }, { shortDescription: 'a'.repeat(121) },
    { mainImage: 'https://unapproved.example/image.jpg' }, { slug: 'settings' },
    { sections: Array(31).fill(base.sections[0]) }]) {
    assert.throws(() => parseServicePayload({ ...base, ...patch }));
  }
});

test('hidden sections and their legacy mirrors are excluded even when every section is hidden', () => {
  const page = publicService({ ...first,
    sections: first.sections.map(s => ({ ...s, visible: false })),
    faqs: [{ question: 'Internal', answer: 'Private' }], oldSlugs: ['old'], revision: 'v1',
  });
  assert.deepEqual(page.sections, []);
  assert.deepEqual(page.faqs, []);
  assert.equal(page.description, '');
  assert.deepEqual(page.process, []);
  assert.equal(page.revision, undefined);
  assert.equal(page.oldSlugs, undefined);
});

test('empty card overrides inherit the selected project, including its image', () => {
  const { default: render } = load('components/services/ServiceSectionsRenderer.tsx', {
    'lucide-react': {}, '@/components/ui/button': {}, 'next/image': 'img', 'next/link': 'a',
    '@/lib/serviceMedia': media, './RelatedProjectsGallery': 'gallery', './StandardIcon': 'icon',
    './ServiceFaqSection': 'faq', './ProcessStepsSection': 'steps',
  });
  const project = { slug: 'office', title: 'Office', image: '/office.webp' };
  const data = { selectedSlugs: ['office'], projectOverrides: [{ slug: 'office', title: '', image: '' }] };
  const service = { name: 'Office lights', sections: [{ id: 'p', type: 'projects', visible: true, data }] };
  const card = render({ service, settings: {}, projects: [project], products: [] }).props.children[0];
  assert.equal(card.props.projects[0].title, 'Office');
  assert.equal(card.props.projects[0].image, '/office.webp');
});

function routes() {
  const docs = [];
  let tick = 0;
  const doc = data => ({ ...data, updatedAt: new Date(++tick), toObject() { return { ...this }; } });
  const model = {
    findOne: async filter => docs.find(s => s.slug === filter.slug),
    exists: async filter => docs.some(s => filter.oldSlugs && s.oldSlugs?.includes(filter.oldSlugs)),
    create: async data => {
      const created = doc({ ...data, _id: String(docs.length + 1) });
      docs.push(created);
      return created;
    },
    findOneAndUpdate: async (filter, update) => {
      const index = docs.findIndex(s => s._id === filter._id && s.updatedAt === filter.updatedAt && !s.deletedAt);
      if (index < 0) return null;
      docs[index] = doc({ ...docs[index], ...update.$set });
      return docs[index];
    },
    findOneAndDelete: async filter => {
      const index = docs.findIndex(s => s._id === filter._id && s.updatedAt === filter.updatedAt);
      return index >= 0 ? docs.splice(index, 1)[0] : null;
    },
  };
  const mocks = { ...db, '@/models/Service': model, '@/lib/adminAuth': { requireAdmin: async () => null },
    '@/lib/servicesServer': server, '@/lib/servicesPayload': payload, 'next/server': { NextResponse: Response } };
  mocks['@/lib/serviceWrites'] = load('lib/serviceWrites.ts', mocks);
  const { POST } = load('app/api/services/route.ts', mocks);
  const { PUT, DELETE } = load('app/api/services/[slug]/route.ts', mocks);
  return {
    list: () => mergeServices(docs),
    create: data => POST({ json: async () => data }),
    edit: (item, changes) => PUT({ json: async () => ({ revision: item.revision, ...changes }) },
      { params: { slug: item.slug } }),
    remove: item => DELETE({ headers: new Headers({ 'X-Service-Revision': item.revision }) },
      { params: { slug: item.slug } }),
  };
}

test('rename, edit again, reject stale updates, then delete without resurrecting a built-in', async () => {
  const api = routes();
  const original = api.list()[0];
  assert.equal((await api.edit(original, { slug: 'renamed' })).status, 200);
  const renamed = api.list().find(s => s.slug === 'renamed');
  assert.equal((await api.edit(renamed, { mainHeading: 'New title' })).status, 200);
  assert.equal((await api.edit(renamed, { mainHeading: 'Stale title' })).status, 409);
  assert.equal((await api.remove(renamed)).status, 409);
  assert.equal((await api.remove(api.list().find(s => s.slug === 'renamed'))).status, 200);
  assert.ok(!api.list().some(s => [original.slug, 'renamed'].includes(s.slug)));
});

test('delete works on untouched defaults and newly created services', async () => {
  const api = routes();
  assert.equal((await api.remove(api.list()[0])).status, 200);
  assert.equal(api.list().length, services.defaultServices.length - 1);
  assert.equal((await api.create({ name: 'Studio design' })).status, 201);
  const item = api.list().find(s => s.slug === 'studio-design');
  assert.equal(item.status, 'draft');
  assert.equal((await api.remove(item)).status, 200);
  assert.ok(!api.list().some(s => s.slug === item.slug));
});

test('image validation decodes supported files and checks type, size and dimensions', async () => {
  const { validateImage, maxImageBytes } = load('lib/imageUpload.ts');
  const sharp = require('sharp');
  const image = (width = 16) => sharp({ create: { width, height: 16, channels: 3, background: 'red' } });
  for (const format of ['png', 'jpeg', 'avif', 'webp']) {
    const bytes = await image().toFormat(format).toBuffer();
    const file = new File([bytes], 'sample.' + format, { type: 'image/' + format });
    assert.deepEqual(await validateImage(file, false), bytes);
  }
  const png = await image().png().toBuffer();
  await assert.rejects(validateImage(new File([png], 'photo.jpg', { type: 'image/jpeg' }), false));
  await assert.rejects(validateImage(new File(['broken'], 'photo.png', { type: 'image/png' }), false));
  await assert.rejects(validateImage(new File([await image(8193).png().toBuffer()], 'wide.png', { type: 'image/png' }), false));
  await assert.rejects(validateImage(new File([new Uint8Array(maxImageBytes + 1)], 'large.png'), false));
});

const site = {
  getSiteUrl: () => 'https://axion.example',
  makeUrl: path => 'https://axion.example' + path,
};
const seo = load('lib/pageMetadata.ts', { '@/lib/sitemap': site });
const navigation = {
  notFound: () => { throw Error('not found'); },
  permanentRedirect: path => { throw Error('redirect ' + path); },
};

test('service metadata respects editor overrides and shares the canonical URL across previews', async () => {
  const published = mergeServices([]).map(publicService);
  const custom = {
    ...published[0], slug: 'custom', seoTitle: 'Custom lighting | Axion Lights',
    metaDescription: 'Custom description', socialImage: '/custom.jpg',
  };
  const { generateMetadata } = load('app/services/[slug]/page.tsx', {
    'next/navigation': navigation, '@/components/StructuredData': 'schema',
    '@/lib/pageMetadata': seo, '@/lib/services': services, '@/lib/sitemap': site,
    '@/lib/serviceSettings': {}, '@/components/services/ServiceSectionsPage': 'page',
    '@/lib/servicesServer': {
      getPublishedServices: async () => [...published, custom],
      findServiceByOldSlug: async slug => slug === 'old' ? custom : undefined,
    },
  });
  const get = slug => generateMetadata({ params: Promise.resolve({ slug }) });
  const titles = new Set();
  for (const item of [...published, custom]) {
    const metadata = await get(item.slug);
    assert.equal(metadata.alternates.canonical, site.makeUrl('/services/' + item.slug));
    assert.equal(metadata.openGraph.url, metadata.alternates.canonical);
    assert.equal(metadata.title.absolute.match(/Axion Lights/g).length, 1);
    assert.equal(metadata.robots.index, true);
    assert.ok(metadata.description);
    assert.match(metadata.twitter.images[0].url, /^https:\/\/.+/);
    assert.notEqual(metadata.twitter.images[0].url, site.getSiteUrl() + '/');
    titles.add(metadata.title.absolute);
  }
  assert.equal(titles.size, published.length + 1);
  const metadata = await get('custom');
  assert.equal(metadata.title.absolute, custom.seoTitle);
  assert.equal(metadata.description, custom.metaDescription);
  assert.equal(metadata.openGraph.images[0].url, site.makeUrl('/custom.jpg'));
  await assert.rejects(get('old'), /redirect \/services\/custom/);
  await assert.rejects(get('missing'), /not found/);
  assert.equal(services.isIndexableService({ ...custom, sections: [] }), false);
  assert.equal(services.isIndexableService({ ...custom, status: 'draft' }), false);
});

test('services HTML and structured data use the same published cards without client fetches', async () => {
  const published = mergeServices([]).map(publicService);
  const { default: render } = load('app/services/page.tsx', {
    '@/components/StructuredData': 'schema', './ServicesClient': 'client',
    '@/lib/pageMetadata': seo, '@/lib/sitemap': site,
    '@/lib/servicesServer': { ...server, getPublishedServices: async () => published },
    '@/lib/projectListing': { getProjectListing: async () => [] },
  });
  const [schema, client] = (await render()).props.children;
  const collection = schema.props.nodes.find(node => node['@type'] === 'CollectionPage');
  const urls = collection.mainEntity.itemListElement.map(item => item.url);
  assert.equal(urls.length, published.length);
  assert.deepEqual(urls, client.props.serviceList.map(card => site.makeUrl('/services/' + card.slug)));
  assert.equal(schema.props.nodes.find(node => node['@type'] === 'FAQPage').mainEntity.length,
    client.props.servicesFaqs.length);
});

test('project pages have self-canonicals, linked pagination, and noindex for empty sectors', async () => {
  const projects = Array.from({ length: 10 }, (_, i) => ({
    title: 'Project ' + i, slug: 'project-' + i, application: 'Commercial',
  }));
  const listing = load('app/projects/ProjectListing.tsx', {
    'next/navigation': navigation, '@/components/StructuredData': 'schema',
    '@/lib/pageMetadata': seo, '@/lib/sitemap': site,
    '@/lib/projectApplications': load('lib/projectApplications.ts'),
    '@/lib/projectListing': { getProjectListing: async () => projects },
    './ProjectsClient': 'client',
  });
  const get = (page, sector) => listing.getProjectsMetadata(Promise.resolve({ page }), sector);
  assert.equal((await get('1')).alternates.canonical, site.makeUrl('/projects'));
  assert.equal((await get('2', 'Commercial')).alternates.canonical,
    site.makeUrl('/projects/application/commercial?page=2'));
  assert.equal((await get('1', 'Retail')).robots.index, false);
  await assert.rejects(get('3'), /not found/);
  await assert.rejects(get('0'), /not found/);
  const [schema, client] = (await listing.default({ searchParams: Promise.resolve({ page: '2' }) })).props.children;
  assert.deepEqual(client.props.projects, projects.slice(9));
  assert.equal(schema.props.nodes[1].mainEntity.itemListElement[0].position, 10);
});

test('service sitemap publishes canonical visible URLs with real modification dates', async () => {
  const sitemap = load('lib/sitemap.ts');
  const updatedAt = '2026-07-03T10:00:00.000Z';
  const { default: render } = load('app/sitemap.ts', {
    '@/lib/db': async () => {},
    '@/models/Category': { find: () => ({ lean: async () => [] }) },
    '@/lib/sitemap': { ...sitemap, ...site }, '@/lib/services': services,
    '@/lib/servicesServer': { getPublishedServices: async () => [
      { ...first, updatedAt }, { ...first, slug: 'hidden', sections: [] },
      { ...first, slug: 'draft', status: 'draft' },
    ] },
  });
  const entries = (await render()).filter(item => item.url.includes('/services/'));
  assert.deepEqual(entries.map(item => item.url), [site.makeUrl('/services/' + first.slug)]);
  assert.equal(entries[0].lastModified.toISOString(), updatedAt);
});
