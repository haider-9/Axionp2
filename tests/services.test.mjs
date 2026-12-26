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
