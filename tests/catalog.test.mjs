import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import ts from 'typescript';

function loadCatalogModule(path, dependencies = {}) {
  const source = readFileSync(new URL(path, import.meta.url), 'utf8');
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
    },
  });
  const exports = {};
  // Substitute the database and the Next runtime so the tests never connect to a live service.
  const requireFixture = (name) => {
    assert(Object.hasOwn(dependencies, name), `Missing test dependency: ${name}`);
    return dependencies[name];
  };
  new Function('require', 'exports', outputText)(requireFixture, exports);
  return exports;
}

const pricing = loadCatalogModule('../src/features/catalog/pricing.ts');
const lighting = { _id: 'lighting-id', name: 'Lighting', slug: 'lighting' };
const accessories = { _id: 'accessories-id', name: 'Accessories', slug: 'accessories' };

const products = [
  {
    _id: 'strip', name: 'LED Strip', slug: 'led-strip', price: 1000, category: lighting,
    description: 'Full product description', subcategories: ['LED Strips'], images: ['/strip.webp'],
    variants: [{ options: [
      { priceModifier: 100, subVariants: [{ options: [
        { priceModifier: 40, subSubVariants: [{ options: [{ priceModifier: 25 }] }] },
      ] }] },
      { priceModifier: 300 },
    ] }],
  },
  {
    _id: 'panel', name: 'LED Panel', slug: 'led-panel', price: 1800, category: lighting,
    subcategories: ['Panels'], images: ['/panel.webp'],
  },
  {
    _id: 'adapter', name: 'Adapter', slug: 'adapter', price: 500, category: accessories,
    subcategories: ['Power'],
  },
];

function fakeQuery(data) {
  let offset = 0;
  let limit = data.length;
  return {
    select() { return this; },
    sort() { return this; },
    collation() { return this; },
    populate() { return this; },
    skip(amount) { offset = amount; return this; },
    limit(amount) { limit = amount; return this; },
    lean: async () => data,
    then: (resolve, reject) => Promise.resolve(data.slice(offset, offset + limit)).then(resolve, reject),
  };
}

function matchesProduct(product, filter) {
  return Object.entries(filter).every(([key, test]) => {
    if (key === '$and') return test.every((filter) => matchesProduct(product, filter));
    if (key === '$or') return test.some((filter) => matchesProduct(product, filter));

    const value = key === 'category' ? product.category._id : product[key];
    const pattern = test.$regex ?? (test instanceof RegExp ? test : null);
    if (pattern) return (Array.isArray(value) ? value : [value]).some((entry) => pattern.test(entry));
    if ('$eq' in test) return test.$eq === value;
    if ('$in' in test) return test.$in.includes(value);
    throw new Error(`Unhandled test filter: ${key}`);
  });
}

function catalogDependencies() {
  return {
    'server-only': {},
    mongoose: { Types: { ObjectId: { isValid: () => true } } },
    '@/lib/db': async () => {},
    '@/models/Products': {
      find(filter) {
        const records = products.filter((record) => matchesProduct(record, filter));
        return fakeQuery(records.map((record) => ({ ...record, toObject: () => structuredClone(record) })));
      },
      countDocuments: async (filter) => products.filter((product) => matchesProduct(product, filter)).length,
      async aggregate(stages) {
        const filter = stages.find((stage) => '$match' in stage).$match;
        const skip = stages.find((stage) => '$skip' in stage).$skip;
        const limit = stages.find((stage) => '$limit' in stage).$limit;
        return products.filter((product) => matchesProduct(product, filter))
          .reverse().slice(skip, skip + limit).map(({ _id }) => ({ _id }));
      },
    },
    '@/models/Category': {
      findOne: async ({ slug }) => [lighting, accessories].find((category) => category.slug === slug),
      find: () => fakeQuery([lighting, accessories]),
      distinct: async () => [lighting._id],
    },
    '@/models/Review': { aggregate: async () => [] },
    '@/models/Sale': { find: () => fakeQuery([{ productIds: ['adapter'], categorySlugs: ['lighting'] }]) },
    '../pricing': pricing,
  };
}

function newCatalog() {
  return loadCatalogModule('../src/features/catalog/server/products.ts', catalogDependencies());
}

test('catalog keeps category, subcategory and pagination semantics', async () => {
  const { listCatalogProducts } = newCatalog();
  const result = await listCatalogProducts(new URLSearchParams({
    category: 'lighting', subcategory: 'led-strips', page: '1', limit: '1',
  }));
  assert.equal(result.status, 200);
  assert.deepEqual(result.body.data.map(({ _id }) => _id), ['strip']);
  assert.equal(result.body.data[0].price, 1165);
  assert.deepEqual(result.body.pagination, { currentPage: 1, totalPages: 1, totalItems: 1, itemsPerPage: 1 });

  const missing = await listCatalogProducts(new URLSearchParams({ category: 'missing' }));
  assert.deepEqual(missing.body, { success: true, data: [], message: 'Category not found' });
});

test('compact search retains ranking and pagination without exposing details', async () => {
  const { listCatalogProducts } = newCatalog();
  const result = await listCatalogProducts(new URLSearchParams({ view: 'card', q: 'LED', limit: '1', page: '2' }));
  assert.equal(result.status, 200);
  assert.deepEqual(result.body.data.map(({ _id }) => _id), ['strip']);
  assert.equal(result.body.pagination.totalItems, 2);
  assert.equal(result.body.pagination.totalPages, 2);
  const [card] = result.body.data;
  assert.equal(card.description, undefined);
  assert.equal(card.variants, undefined);
  assert.deepEqual(card.priceRange, { min: 25, max: 300, hasRange: true });
});

test('price filters use the nested minimum and explicit IDs keep base prices', async () => {
  const { listCatalogProducts } = newCatalog();
  const filtered = await listCatalogProducts(new URLSearchParams({ minPrice: '1100', maxPrice: '1200', page: '1', limit: '12' }));
  assert.deepEqual(filtered.body.data.map(({ _id, price }) => [_id, price]), [['strip', 1165]]);

  const ids = await listCatalogProducts(new URLSearchParams({ ids: 'panel,strip' }));
  assert.deepEqual(ids.body.data.map(({ _id, price }) => [_id, price]), [['panel', 1800], ['strip', 1000]]);

  const sales = await listCatalogProducts(new URLSearchParams({ scope: 'active-sales' }));
  assert.deepEqual(sales.body.data.map(({ _id, price }) => [_id, price]), [['strip', 1165], ['panel', 1800], ['adapter', 500]]);
  assert.equal(pricing.getCatalogMinimumPrice({ price: 100, variants: [{ options: [{ priceModifier: -100 }] }] }), null);
});

test('storefront query retains cache duration and the API wire representation', async () => {
  const cacheOptions = [];
  const productQueries = [];
  const storefront = loadCatalogModule('../src/features/catalog/server/storefront.ts', {
    'server-only': {},
    react: { cache: (callback) => callback },
    'next/cache': { unstable_cache: (callback, _keys, options) => {
      cacheOptions.push(options);
      return callback;
    } },
    './categories': { listCatalogCategories: async () => [lighting] },
    './products': { listCatalogProducts: async (params) => {
      productQueries.push(Object.fromEntries(params));
      return { body: { success: true, data: [{ ...products[0], createdAt: new Date('2026-01-01') }],
        pagination: { totalPages: 2, totalItems: 13 } } };
    } },
  });
  const result = await storefront.getStorefrontProducts('lighting', 'led-strips', 2);
  assert.deepEqual(productQueries, [{ page: '2', limit: '12', category: 'lighting', subcategory: 'led-strips' }]);
  assert.equal(result.products[0].createdAt, '2026-01-01T00:00:00.000Z');
  assert.equal(result.totalPages, 2);
  assert.equal(result.totalItems, 13);
  assert.deepEqual(await storefront.getStorefrontCategories(), [lighting]);
  assert(cacheOptions.every(({ revalidate }) => revalidate === 3600));
});
