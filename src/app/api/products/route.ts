import { getProductCardPriceRange } from '@/lib/productCardPrice';
import { sanitizeRichTextField } from '@/lib/sanitizeRichText';
import { requireAdmin } from '@/lib/adminAuth';
import { NextRequest, NextResponse } from 'next/server';
import mongoose, { Types } from 'mongoose';
import dbConnect from '@/lib/db';
import Product from '@/models/Products';
import Category from '@/models/Category';
import Review from '@/models/Review';
import Sale from '@/models/Sale';
// Simplified type definitions to avoid deep type instantiation
interface SimpleVariantOption {
  _id?: string;
  label: string;
  value: string;
  priceModifier: number;
  stock: number;
  image?: string;
  sku?: string;
  subVariants?: SimpleSubVariant[];
  customProperties?: Record<string, unknown>;
  specifications: { name: string; value: string }[];
}

interface SimpleSubVariant {
  _id?: string;
  name: string;
  type: 'color' | 'size' | 'text' | 'dropdown';
  required: boolean;
  options: SimpleSubVariantOption[];
}

interface SimpleSubVariantOption {
  _id?: string;
  label: string;
  value: string;
  priceModifier: number;
  stock: number;
  image?: string;
  sku?: string;
  subSubVariants?: SimpleSubSubVariant[];
  customProperties?: Record<string, unknown>;
  specifications: { name: string; value: string }[];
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

interface SimpleSubSubVariant {
  _id?: string;
  name: string;
  type: 'color' | 'size' | 'text' | 'dropdown';
  required: boolean;
  options: SimpleSubSubVariantOption[];
}

interface SimpleSubSubVariantOption {
  _id?: string;
  label: string;
  value: string;
  priceModifier: number;
  stock: number;
  image?: string;
  sku?: string;
  customProperties?: Record<string, unknown>;
  specifications: { name: string; value: string }[];
}

interface SimpleVariant {
  _id?: string;
  name: string;
  type: 'color' | 'size' | 'text' | 'dropdown';
  required: boolean;
  options: SimpleVariantOption[];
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
  variants?: SimpleVariant[];
}) {
  const { _id, name, slug, price, images, category, rating, numReviews, variants } = product;
  return {
    _id, name, slug, price, images, category, rating, numReviews,
    priceRange: getProductCardPriceRange(price, variants),
  };
}

export async function GET(request: NextRequest) {
  try {
    await dbConnect();

    const { searchParams } = new URL(request.url);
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
        return NextResponse.json({ success: true, data: [] });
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
        return NextResponse.json({ success: true, data: sorted });
      } catch (idsError) {
        console.error('Error fetching products by IDs:', idsError);
        // Fallback: try without population
        let products = await Product.find({ _id: { $in: rawIds } })
          .select(
            'name slug price images featured inStock stock rating numReviews category description variants subcategories',
          )
          .lean<ProductDTO[]>();

        products = await withCombinedReviews(products);

        return NextResponse.json({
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
      if (!query.$or.length) return NextResponse.json({ success: true, data: [] });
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
          return NextResponse.json({
            success: true,
            data: [],
            message: 'Category not found',
          });
        }
      } catch (categoryError) {
        console.error('Error finding category:', categoryError);
        return NextResponse.json(
          {
            success: false,
            message: 'Error finding category',
            error: categoryError instanceof Error ? categoryError.message : 'Unknown error',
          },
          { status: 500 },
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

    try {
      const allProducts = await createCatalogQuery().populate({
        path: 'category',
        select: 'name slug',
        options: { strictPopulate: false },
      });

      // Log first few products to debug subcategories
      if (subcategory && allProducts.length > 0) {
        console.log('Sample products with subcategories:', allProducts.slice(0, 3).map(p => {
          const productWithSubcats = p as typeof p & { subcategories?: string[] };
          return {
            name: p.name,
            subcategories: productWithSubcats.subcategories
          };
        }));
      }

      // Step 2: Process products to calculate actual prices from variants
      const processedProducts = allProducts.map((product) => {
        const productObj = product.toObject();
        if (explicitSaleProductIds.has(String(productObj._id))) return productObj;

        // Calculate the minimum price from variants
        if (productObj.variants && productObj.variants.length > 0) {
          let minPrice = Infinity;
          const basePrice = productObj.price || 0;

          const findMinPrice = (options: SimpleVariantOption[], currentPrice: number) => {
            options.forEach((option: SimpleVariantOption) => {
              const optionPrice = currentPrice + (option.priceModifier || 0);

              // Check if this option has sub-variants
              let hasSubVariants = false;

              if (option.subVariants && option.subVariants.length > 0) {
                hasSubVariants = true;
                option.subVariants.forEach((subVariant: SimpleSubVariant) => {
                  if (subVariant.options) {
                    findMinPrice(subVariant.options as SimpleVariantOption[], optionPrice);
                  }
                });
              }

              const optionWithSubSub = option as SimpleVariantOption & {
                subSubVariants?: SimpleSubSubVariant[];
              };
              if (optionWithSubSub.subSubVariants && optionWithSubSub.subSubVariants.length > 0) {
                hasSubVariants = true;
                optionWithSubSub.subSubVariants.forEach((subSubVariant: SimpleSubSubVariant) => {
                  if (subSubVariant.options) {
                    findMinPrice(subSubVariant.options as SimpleVariantOption[], optionPrice);
                  }
                });
              }

              // If no sub-variants, this is a leaf node - record the price
              if (!hasSubVariants && optionPrice > 0) {
                minPrice = Math.min(minPrice, optionPrice);
              }
            });
          };

          (productObj.variants as unknown as SimpleVariant[]).forEach((variant: SimpleVariant) => {
            if (variant.options) {
              findMinPrice(variant.options, basePrice);
            }
          });

          // Set the calculated minimum price
          if (minPrice !== Infinity && minPrice > 0) {
            productObj.calculatedPrice = minPrice;
            productObj.price = minPrice; // Update the price field for sorting/filtering
          } else if (minPrice === Infinity) {
            // No valid prices found in variants, keep base price
            productObj.calculatedPrice = basePrice;
          }
        }

        return productObj;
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
      let totalCount = filteredProducts.length;
      if (page && limit && !minPrice && !maxPrice) {
        // Only use database count if no client-side filtering was applied
        totalCount = await Product.countDocuments(query);
      }

      // Apply pagination to filtered products
      let paginatedProducts = filteredProducts;
      if (page && limit && !pageInDatabase) {
        const pageNum = Math.max(1, Number(page));
        const limitNum = Math.max(1, Number(limit));
        const skip = (pageNum - 1) * limitNum;
        paginatedProducts = filteredProducts.slice(skip, skip + limitNum);
      }

      if (!sortByRating) paginatedProducts = await withCombinedReviews(paginatedProducts);

      return NextResponse.json({
        success: true,
        data: cardView ? paginatedProducts.map(toProductCard) : paginatedProducts,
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
    } catch (queryError) {
      console.warn('Query with population failed, trying without:', queryError);

      const allProducts = await createCatalogQuery();

      // Process products to calculate actual prices from variants (same logic as above)
      const processedProducts = allProducts.map((product) => {
        const productObj = product.toObject();
        if (explicitSaleProductIds.has(String(productObj._id))) return productObj;

        if (productObj.variants && productObj.variants.length > 0) {
          let minPrice = Infinity;
          const basePrice = productObj.price || 0;

          const findMinPrice = (options: SimpleVariantOption[], currentPrice: number) => {
            options.forEach((option: SimpleVariantOption) => {
              const optionPrice = currentPrice + (option.priceModifier || 0);

              let hasSubVariants = false;

              if (option.subVariants && option.subVariants.length > 0) {
                hasSubVariants = true;
                option.subVariants.forEach((subVariant: SimpleSubVariant) => {
                  if (subVariant.options) {
                    findMinPrice(subVariant.options as SimpleVariantOption[], optionPrice);
                  }
                });
              }

              const optionWithSubSub = option as SimpleVariantOption & {
                subSubVariants?: SimpleSubSubVariant[];
              };
              if (optionWithSubSub.subSubVariants && optionWithSubSub.subSubVariants.length > 0) {
                hasSubVariants = true;
                optionWithSubSub.subSubVariants.forEach((subSubVariant: SimpleSubSubVariant) => {
                  if (subSubVariant.options) {
                    findMinPrice(subSubVariant.options as SimpleVariantOption[], optionPrice);
                  }
                });
              }

              if (!hasSubVariants && optionPrice > 0) {
                minPrice = Math.min(minPrice, optionPrice);
              }
            });
          };

          (productObj.variants as unknown as SimpleVariant[]).forEach((variant: SimpleVariant) => {
            if (variant.options) {
              findMinPrice(variant.options, basePrice);
            }
          });

          if (minPrice !== Infinity && minPrice > 0) {
            productObj.calculatedPrice = minPrice;
            productObj.price = minPrice;
          }
        }

        return productObj;
      });

      // Apply price filtering and sorting (same logic as above)
      let filteredProducts = processedProducts;
      if (minPrice || maxPrice) {
        console.log(`\n========== PRICE FILTER APPLIED (Fallback) ==========`);
        console.log(`Filter Range: Rs. ${minPrice || '0'} - ${maxPrice || '∞'}`);
        console.log(`Total products before filtering: ${processedProducts.length}`);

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

      let totalCount = filteredProducts.length;
      if (page && limit && !minPrice && !maxPrice) {
        totalCount = await Product.countDocuments(query);
      }

      let paginatedProducts = filteredProducts;
      if (page && limit && !pageInDatabase) {
        const pageNum = Math.max(1, Number(page));
        const limitNum = Math.max(1, Number(limit));
        const skip = (pageNum - 1) * limitNum;
        paginatedProducts = filteredProducts.slice(skip, skip + limitNum);
      }

      if (!sortByRating) paginatedProducts = await withCombinedReviews(paginatedProducts);

      return NextResponse.json({
        success: true,
        data: cardView ? paginatedProducts.map(toProductCard) : paginatedProducts,
        warning: 'Fetched without category population due to error',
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
  } catch (error) {
    console.error('Error fetching products:', error);

    if (error instanceof Error && error.name === 'MongooseServerSelectionError') {
      return NextResponse.json(
        { success: false, error: 'Database connection timeout. Please try again.' },
        { status: 504 },
      );
    }

    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch products. Please check your connection and try again.',
      },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
  const authError = await requireAdmin();
  if (authError) return authError;

  try {
    await dbConnect();
    const formData = await request.formData();

    // Handle category - find by name and get ObjectId
    const categoryName = formData.get('category') as string;
    let categoryId = null;

    if (categoryName && categoryName !== 'Create New Category...') {
      const category = await Category.findOne({ name: categoryName });
      if (category) {
        categoryId = category._id;
      } else {
        return NextResponse.json({ success: false, error: 'Category not found' }, { status: 400 });
      }
    }

    // Parse specifications
    const specificationsData = formData.get('specifications');
    let specifications = [];
    if (specificationsData) {
      try {
        specifications = JSON.parse(specificationsData as string);
      } catch (error) {
        console.error('Error parsing specifications:', error);
      }
    }

    // Parse shipping data
    const shippingData = formData.get('shipping');
    let shipping = {};
    if (shippingData) {
      try {
        shipping = JSON.parse(shippingData as string);
      } catch (error) {
        console.error('Error parsing shipping data:', error);
      }
    }

    // Parse variants
    const variantsData = formData.get('variants');
    let variants = [];
    if (variantsData) {
      try {
        variants = JSON.parse(variantsData as string);
      } catch (error) {
        console.error('Error parsing variants:', error);
      }
    }

    // Parse subcategories (as JSON array of strings or multiple fields)
    let subcategories: string[] = [];
    const subcatsData = formData.get('subcategories');
    if (subcatsData) {
      try {
        const parsed = JSON.parse(subcatsData as string);
        if (Array.isArray(parsed)) subcategories = parsed.filter(Boolean);
      } catch {
        // If not JSON, collect all fields named 'subcategories'
        subcategories = formData.getAll('subcategories').map(String).filter(Boolean);
      }
    }

    // Parse addons (enhanced system)
    const addonsData = formData.get('addons');
    let addons = [];
    if (addonsData) {
      try {
        addons = JSON.parse(addonsData as string);
      } catch (error) {
        console.error('Error parsing addons:', error);
      }
    }

    // Convert variant and option string IDs to MongoDB ObjectIds and handle sub-variants
    const processedVariants = (variants as SimpleVariant[]).map((variant) => ({
      ...variant,
      _id: new Types.ObjectId(), // Generate new ObjectId for the variant
      options: variant.options.map((option) => ({
        ...option,
        _id: new Types.ObjectId(), // Generate new ObjectId for each option
        // Ensure customProperties is properly handled
        customProperties: option.customProperties || {},
        // Generate SKU if not provided
        sku:
          option.sku ||
          `${formData.get('slug')}-${variant.name}-${option.value}`
            .toUpperCase()
            .replace(/[^A-Z0-9-]/g, '-'),
        // Process sub-variants if they exist (up to 3 levels)
        subVariants: option.subVariants
          ? option.subVariants.map((subVariant) => ({
              ...subVariant,
              _id: new Types.ObjectId(), // Generate new ObjectId for sub-variant
              options: subVariant.options.map((subOption) => ({
                ...subOption,
                _id: new Types.ObjectId(), // Generate new ObjectId for sub-option
                customProperties: subOption.customProperties || {},
                sku:
                  subOption.sku ||
                  `${formData.get('slug')}-${variant.name}-${option.value}-${subVariant.name}-${subOption.value}`
                    .toUpperCase()
                    .replace(/[^A-Z0-9-]/g, '-'),
                // Process sub-sub-variants if they exist
                subSubVariants: subOption.subSubVariants
                  ? subOption.subSubVariants.map((subSubVariant) => ({
                      ...subSubVariant,
                      _id: new Types.ObjectId(), // Generate new ObjectId for sub-sub-variant
                      options: subSubVariant.options.map((subSubOption) => ({
                        ...subSubOption,
                        _id: new Types.ObjectId(), // Generate new ObjectId for sub-sub-option
                        customProperties: subSubOption.customProperties || {},
                        sku:
                          subSubOption.sku ||
                          `${formData.get('slug')}-${variant.name}-${option.value}-${subVariant.name}-${subOption.value}-${subSubVariant.name}-${subSubOption.value}`
                            .toUpperCase()
                            .replace(/[^A-Z0-9-]/g, '-'),
                      })),
                    }))
                  : undefined,
              })),
            }))
          : undefined,
      })),
    }));

    // Extract and process meta fields
    const metaTitleRaw = formData.get('metaTitle');
    const metaDescriptionRaw = formData.get('metaDescription');
    const metaKeywordsRaw = formData.get('metaKeywords');
    
    const metaTitle = metaTitleRaw && typeof metaTitleRaw === 'string' && metaTitleRaw.trim() !== '' 
      ? metaTitleRaw.trim() 
      : undefined;
    const metaDescription = metaDescriptionRaw && typeof metaDescriptionRaw === 'string' && metaDescriptionRaw.trim() !== '' 
      ? metaDescriptionRaw.trim() 
      : undefined;
    const metaKeywords = metaKeywordsRaw && typeof metaKeywordsRaw === 'string' && metaKeywordsRaw.trim() !== '' 
      ? metaKeywordsRaw.trim() 
      : undefined;

    const productData = {
      name: formData.get('name'),
      slug: formData.get('slug'),
      price: Number(formData.get('price')),
      description: sanitizeRichTextField(formData.get('description')),
      category: categoryId,
      // Removed stock field - now handled at variant level
      featured: formData.get('featured') === 'true',
      rating: formData.get('rating') ? Number(formData.get('rating')) : 0,
      numReviews: formData.get('numReviews') ? Number(formData.get('numReviews')) : 0,
      // SEO Meta fields (optional)
      metaTitle,
      metaDescription,
      metaKeywords,
      images: formData.getAll('images'),
      video: formData.get('video') || undefined,
      colors: formData.getAll('colors'),
      sizes: formData.getAll('sizes'),
      variants: processedVariants,
      addons,
      specifications: specifications,
      shipping: shipping,
      subcategories,
    };

    const product = await Product.create(productData);

    return NextResponse.json({
      success: true,
      data: product.toObject(),
    });
  } catch (error) {
    console.error('Error creating product:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create product' },
      { status: 500 },
    );
  }
}
