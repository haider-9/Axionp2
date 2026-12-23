import 'server-only';

import mongoose, { Types } from 'mongoose';
import dbConnect from '@/lib/db';
import Product from '@/models/Products';
import Category from '@/models/Category';
import Review from '@/models/Review';
import Sale from '@/models/Sale';
import type { CatalogPagination, CatalogProductCard } from '../contracts';
import { getCatalogMinimumPrice, getProductCardPriceRange } from '../pricing';

type CatalogQueryBody =
  | { success: true; data: unknown[]; pagination?: CatalogPagination; message?: string; warning?: string }
  | { success: false; error: string; message?: string };

interface CatalogQueryResult {
  body: CatalogQueryBody;
  status: number;
}

function catalogResult(body: CatalogQueryBody, status = 200): CatalogQueryResult {
  return { body, status };
}

interface ProductDTO {
  _id: string;
  name: string;
  featured: boolean;
  createdAt: Date;
  updatedAt: Date;
  rating?: number;
  numReviews?: number;
  category?: {
    name: string;
    slug: string;
  };
}

async function withCombinedReviews<T extends { _id: unknown; rating?: number; numReviews?: number }>(
  products: T[],
) {
  if (products.length === 0) return products;

  const reviewCounts = await Review.aggregate<{
    _id: Types.ObjectId;
    count: number;
    totalRating: number;
  }>([
    { $match: { productId: { $in: products.map((product) => product._id) } } },
    { $group: { _id: '$productId', count: { $sum: 1 }, totalRating: { $sum: '$rating' } } },
  ]);
  const reviewsByProduct = new Map(reviewCounts.map((review) => [String(review._id), review]));

  return products.map((product) => {
    const initialRating = product.rating || 0;
    const initialCount = product.numReviews || 0;
    const reviews = reviewsByProduct.get(String(product._id));

    if (!reviews) return { ...product, rating: initialRating, numReviews: initialCount };

    const numReviews = initialCount + reviews.count;
    const totalRating = initialRating * initialCount + reviews.totalRating;
    const rating = numReviews > 0 ? Number((totalRating / numReviews).toFixed(1)) : 0;
    return { ...product, rating, numReviews };
  });
}

function escapeRegex(text: string) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function toProductCard(product: {
  _id: unknown;
  name: string;
  slug: string;
  price: number;
  images?: string[];
  category?: unknown;
  rating?: number;
  numReviews?: number;
  variants?: Parameters<typeof getProductCardPriceRange>[1];
}) {
  const { _id, name, slug, price, images, category, rating, numReviews, variants } = product;
  return {
    _id, name, slug, price, images, category, rating, numReviews,
    priceRange: getProductCardPriceRange(price, variants),
  } satisfies Omit<CatalogProductCard, '_id' | 'category'> & { _id: unknown; category?: unknown };
}

export async function listCatalogProducts(searchParams: URLSearchParams): Promise<CatalogQueryResult> {
  try {
    await dbConnect();

    const featured = searchParams.get('featured');
    const category = searchParams.get('category');
    const subcategory = searchParams.get('subcategory');
    const cardView = searchParams.get('view') === 'card';
    const scope = searchParams.get('scope');
    const searchTerm = (searchParams.get('q') ?? '').slice(0, 120).trim();
    const terms = searchTerm.split(/\s+/).filter(Boolean).slice(0, 8);
    const limit = cardView ? String(Math.min(48, Math.max(1, parseInt(searchParams.get('limit') || '', 10) || 12))) : searchParams.get('limit');
    const page = cardView ? String(Math.min(100_000, Math.max(1, parseInt(searchParams.get('page') || '', 10) || 1))) : searchParams.get('page');
    const idsParam = searchParams.get('ids');
    const minPrice = searchParams.get('minPrice');
    const maxPrice = searchParams.get('maxPrice');
    const sortBy = searchParams.get('sortBy');

    const query: {
      featured?: boolean;
      'category.slug'?: string;
      category?: mongoose.Types.ObjectId | { $eq: mongoose.Types.ObjectId };
      subcategories?: string | { $regex: RegExp } | Record<string, unknown>;
      price?: {
        $gte?: number;
        $lte?: number;
      };
      _id?: { $in: string[] };
      $and?: { $or: Record<string, RegExp | { $in: mongoose.Types.ObjectId[] }>[] }[];
      $or?: ({ _id: { $in: string[] } } | { category: { $in: mongoose.Types.ObjectId[] } })[];
    } = {};

    // If explicit IDs are provided, fetch those products and return early
    if (idsParam) {
      const rawIds = idsParam
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      if (rawIds.length === 0) {
        return catalogResult({ success: true, data: [] });
      }

      try {
        let products = await Product.find({ _id: { $in: rawIds } })
          .select(
            'name slug price images featured inStock stock rating numReviews category description variants subcategories',
          )
          .populate({
            path: 'category',
            select: 'name slug',
            options: { strictPopulate: false },
          })
          .lean<ProductDTO[]>();

        products = await withCombinedReviews(products);

        // Preserve input order
        const orderMap = new Map(rawIds.map((id, idx) => [id, idx]));
        const sorted = products
          .map((p) => ({ p, idx: orderMap.get(String(p._id)) ?? 0 }))
          .sort((a, b) => a.idx - b.idx)
          .map(({ p }) => p);
        return catalogResult({ success: true, data: sorted });
      } catch (idsError) {
        console.error('Error fetching products by IDs:', idsError);
        // Fallback: try without population
        let products = await Product.find({ _id: { $in: rawIds } })
          .select(
            'name slug price images featured inStock stock rating numReviews category description variants subcategories',
          )
          .lean<ProductDTO[]>();

        products = await withCombinedReviews(products);

        return catalogResult({
          success: true,
          data: products,
          warning: 'Fetched without category population',
        });
      }
    }

    const explicitSaleProductIds = new Set<string>();
    if (scope === 'active-sales' && !idsParam) {
      const sales = await Sale.find({ active: true, endsAt: { $gt: new Date() } })
        .select('productIds categorySlugs').lean<{ productIds?: string[]; categorySlugs?: string[] }[]>();
      for (const sale of sales) {
        sale.productIds?.filter(Types.ObjectId.isValid).forEach((id) => explicitSaleProductIds.add(id));
      }
      const productIds = [...explicitSaleProductIds];
      const slugs = [...new Set(sales.flatMap((sale) => sale.categorySlugs ?? []))];
      const categoryIds = slugs.length ? await Category.distinct('_id', { slug: { $in: slugs } }) : [];

      query.$or = [];
      if (productIds.length) query.$or.push({ _id: { $in: productIds } });
      if (categoryIds.length) query.$or.push({ category: { $in: categoryIds } });
      if (!query.$or.length) return catalogResult({ success: true, data: [] });
    }

    if (cardView && terms.length) {
      const patterns = terms.map((term) => new RegExp(escapeRegex(term), 'i'));
      const categories = await Category.find({
        $or: [{ name: { $in: patterns } }, { slug: { $in: patterns } }],
      }).select('name slug').lean<{ _id: Types.ObjectId; name: string; slug: string }[]>();

      query.$and = patterns.map((pattern) => {
        const matches = ['name', 'slug', 'subcategories', 'colors', 'sizes'].map((field) => ({
          [field]: pattern,
        }));
        const categoryIds = categories
          .filter((item) => pattern.test(item.name) || pattern.test(item.slug))
          .map((item) => item._id);
        return { $or: [...matches, { category: { $in: categoryIds } }] };
      });
    }

    // Price filtering will be done after processing products since prices are in variants

    // Filter by featured status if specified
    if (featured === 'true') {
      query.featured = true;
    }

    if (category) {
      try {
        // Find category by slug
        const categoryDoc = await Category.findOne({ slug: category });
        if (categoryDoc) {
          // Use category _id for querying since it's a reference
          query.category = { $eq: categoryDoc._id };
        } else {
          // Return empty array if category not found
          return catalogResult({
            success: true,
            data: [],
            message: 'Category not found',
          });
        }
      } catch (categoryError) {
        console.error('Error finding category:', categoryError);
        return catalogResult(
          {
            success: false,
            message: 'Error finding category',
            error: categoryError instanceof Error ? categoryError.message : 'Unknown error',
          },
          500,
        );
      }
    }

    // Filter by subcategory if specified
    if (subcategory) {
      console.log('Filtering by subcategory (URL format):', subcategory);

      // Convert URL format (garden-lights) back to display format (Garden Lights)
      // Capitalize first letter of each word
      const subcategoryPattern = subcategory
        .split('-')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
        .join(' ');

      console.log('Converted to display format:', subcategoryPattern);

      // Use case-insensitive regex for flexible matching
      query.subcategories = { $regex: new RegExp(`^${escapeRegex(subcategoryPattern)}$`, 'i') };
    }

    const pageNumber = Number(page);
    const pageSize = Number(limit);
    const sortByNameInDatabase = cardView && sortBy === 'name-asc';
    const sortByRating = cardView && sortBy === 'rating';
    const pageInDatabase =
      Number.isSafeInteger(pageNumber) && pageNumber > 0 &&
      Number.isSafeInteger(pageSize) && pageSize > 0 &&
      Number.isSafeInteger((pageNumber - 1) * pageSize) &&
      !minPrice && !maxPrice && (!sortBy || sortBy === 'default' || sortByNameInDatabase);

    const rankByRelevance = cardView && terms.length > 0 && (!sortBy || sortBy === 'default');
    const escapedSearch = escapeRegex(searchTerm);
    const nameMatches = [
      new RegExp(`^${escapedSearch}$`, 'i'),
      new RegExp(`^${escapedSearch}`, 'i'),
      new RegExp(escapedSearch, 'i'),
    ];
    const pageOffset = (pageNumber - 1) * pageSize;

    // Rank matching IDs in MongoDB before loading card fields and variants for this page.
    const rankedIds = rankByRelevance && pageInDatabase
      ? await Product.aggregate<{ _id: Types.ObjectId }>([
          { $match: query },
          { $set: { relevance: { $switch: {
            branches: nameMatches.map((regex, index) => ({
              case: { $regexMatch: { input: { $ifNull: ['$name', ''] }, regex } },
              then: nameMatches.length - index,
            })),
            default: 0,
          } } } },
          { $sort: { relevance: -1, createdAt: -1, _id: -1 } },
          { $skip: pageOffset },
          { $limit: pageSize },
          { $project: { _id: 1 } },
        ])
      : null;
    const ranks = rankedIds && new Map(rankedIds.map(({ _id }, index) => [String(_id), index]));
    const nameRank = (name: string) => {
      const index = nameMatches.findIndex((pattern) => pattern.test(name));
      return index === -1 ? 0 : nameMatches.length - index;
    };
    const sortByRelevance = (a: { _id: unknown; name: string }, b: { _id: unknown; name: string }) => {
      if (ranks) return (ranks.get(String(a._id)) ?? 0) - (ranks.get(String(b._id)) ?? 0);
      return nameRank(b.name) - nameRank(a.name);
    };

    const createCatalogQuery = () => {
      const catalog = Product.find(rankedIds ? { _id: { $in: rankedIds.map(({ _id }) => _id) } } : query)
        .select(cardView
          ? 'name slug price images rating numReviews category variants'
          : 'name slug price images featured inStock stock rating numReviews category description variants subcategories')
        .sort(sortByNameInDatabase ? { name: 1, _id: 1 } : { createdAt: -1, _id: -1 });

      if (sortByNameInDatabase) catalog.collation({ locale: 'en', strength: 2 });

      if (pageInDatabase && !rankedIds) catalog.skip(pageOffset).limit(pageSize);
      return catalog;
    };

    async function prepareResults(
      allProducts: Awaited<ReturnType<typeof createCatalogQuery>>,
      catalogCount: number | null,
      withoutCategory = false,
    ) {
      const processedProducts = allProducts.map((product) => {
        const item = product.toObject();
        if (explicitSaleProductIds.has(String(item._id)) || !item.variants?.length) return item;

        const min = getCatalogMinimumPrice(item);
        if (min !== null) {
          item.calculatedPrice = min;
          item.price = min;
        } else if (!withoutCategory) {
          item.calculatedPrice = item.price || 0;
        }
        return item;
      });

      // Apply price filtering on processed products if needed
      let filteredProducts = processedProducts;
      if (minPrice || maxPrice) {

        filteredProducts = processedProducts.filter((product) => {
          const productPrice = product.calculatedPrice || product.price;
          let matchesPrice = true;

          if (minPrice) {
            const min = parseFloat(minPrice);
            if (!isNaN(min)) {
              matchesPrice = matchesPrice && productPrice >= min;
            }
          }

          if (maxPrice) {
            const max = parseFloat(maxPrice);
            if (!isNaN(max)) {
              matchesPrice = matchesPrice && productPrice <= max;
            }
          }

          return matchesPrice;
        });
      }

      // Apply sorting on filtered products
      if (rankByRelevance) filteredProducts.sort(sortByRelevance);
      if (sortByRating) {
        filteredProducts = await withCombinedReviews(filteredProducts);
        filteredProducts.sort((a, b) => (b.rating || 0) - (a.rating || 0));
      }
      if (sortBy && sortBy !== 'default' && !sortByNameInDatabase && !sortByRating) {
        filteredProducts.sort((a, b) => {
          const priceA = a.calculatedPrice || a.price;
          const priceB = b.calculatedPrice || b.price;

          switch (sortBy) {
            case 'price-asc':
              return (Number(priceA) || 0) - (Number(priceB) || 0);
            case 'price-desc':
              return (Number(priceB) || 0) - (Number(priceA) || 0);
            case 'name-asc':
              return (a.name || '').localeCompare(b.name || '');
            case 'name-desc':
              return (b.name || '').localeCompare(a.name || '');
            default:
              return 0;
          }
        });
      }

      // Get total count for pagination
      const totalCount = catalogCount ?? filteredProducts.length;

      // Apply pagination to filtered products
      let paginatedProducts = filteredProducts;
      if (page && limit && !pageInDatabase) {
        const pageNum = Math.max(1, Number(page));
        const limitNum = Math.max(1, Number(limit));
        const skip = (pageNum - 1) * limitNum;
        paginatedProducts = filteredProducts.slice(skip, skip + limitNum);
      }

      if (!sortByRating) paginatedProducts = await withCombinedReviews(paginatedProducts);

      return catalogResult({
        success: true,
        data: cardView ? paginatedProducts.map(toProductCard) : paginatedProducts,
        ...(withoutCategory ? { warning: 'Fetched without category population due to error' } : {}),
        pagination:
          page && limit
            ? {
                currentPage: Number(page),
                totalPages: Math.ceil(totalCount / Number(limit)),
                totalItems: totalCount,
                itemsPerPage: Number(limit),
              }
            : undefined,
      });
    }

    const catalogCount = page && limit && !minPrice && !maxPrice
      ? Product.countDocuments(query).then((count) => count)
      : Promise.resolve(null);
    try {
      const allProducts = createCatalogQuery().populate({
        path: 'category',
        select: 'name slug',
        options: { strictPopulate: false },
      });
      const [products, count] = await Promise.all([allProducts, catalogCount]);
      return await prepareResults(products, count);
    } catch (queryError) {
      console.warn('Query with population failed, trying without:', queryError);
      const [products, count] = await Promise.all([createCatalogQuery(), catalogCount]);
      return await prepareResults(products, count, true);
    }
  } catch (error) {
    console.error('Error fetching products:', error);

    if (error instanceof Error && error.name === 'MongooseServerSelectionError') {
      return catalogResult(
        { success: false, error: 'Database connection timeout. Please try again.' },
        504,
      );
    }

    return catalogResult(
      {
        success: false,
        error: 'Failed to fetch products. Please check your connection and try again.',
      },
      500,
    );
  }
}
