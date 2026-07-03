import { NextRequest, NextResponse } from 'next/server';
import mongoose, { Types } from 'mongoose';
import dbConnect from '@/lib/db';
import Product from '@/models/Products';
import Category from '@/models/Category';
import Review from '@/models/Review';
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

export async function GET(request: NextRequest) {
  try {
    // Enhanced connection with retry mechanism
    let retries = 3;
    while (retries > 0) {
      try {
        await Promise.race([
          dbConnect(),
          new Promise((_, reject) => setTimeout(() => reject(new Error('DB timeout')), 8000)),
        ]);
        break;
      } catch (error) {
        retries--;
        if (retries === 0) throw error;
        await new Promise((resolve) => setTimeout(resolve, 1000));
      }
    }

    const { searchParams } = new URL(request.url);
    const featured = searchParams.get('featured');
    const category = searchParams.get('category');
    const subcategory = searchParams.get('subcategory');
    const limit = searchParams.get('limit');
    const page = searchParams.get('page');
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

        // Calculate combined reviews for products fetched by IDs
        if (products.length > 0) {
          const productIds = products.map(p => p._id);
          
          // Get review counts from database for these products
          const reviewCounts = await Review.aggregate([
            {
              $match: {
                productId: { $in: productIds }
              }
            },
            {
              $group: {
                _id: '$productId',
                dbReviewCount: { $sum: 1 },
                dbTotalRating: { $sum: '$rating' }
              }
            }
          ]);

          // Create a map for quick lookup
          const reviewMap = new Map();
          reviewCounts.forEach(review => {
            reviewMap.set(review._id.toString(), {
              dbReviewCount: review.dbReviewCount,
              dbTotalRating: review.dbTotalRating
            });
          });

          // Update products with combined review data
          products = products.map(product => {
            const productReviews = reviewMap.get(product._id.toString());
            
            if (productReviews) {
              // We have database reviews - calculate combined
              const initialRating = product.rating || 0;
              const initialNumReviews = product.numReviews || 0;
              const dbReviewCount = productReviews.dbReviewCount;
              const dbTotalRating = productReviews.dbTotalRating;
              
              // Formula: (initial_rating * initial_count + db_ratings_sum) / (initial_count + db_count)
              const totalRatingPoints = (initialRating * initialNumReviews) + dbTotalRating;
              const totalReviewCount = initialNumReviews + dbReviewCount;
              
              const combinedRating = totalReviewCount > 0 ? totalRatingPoints / totalReviewCount : 0;
              const combinedNumReviews = totalReviewCount;
              
              return {
                ...product,
                rating: parseFloat(combinedRating.toFixed(1)),
                numReviews: combinedNumReviews
              };
            }
            
            // No database reviews - use initial values
            return {
              ...product,
              rating: product.rating || 0,
              numReviews: product.numReviews || 0
            };
          });
        }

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

        // Calculate combined reviews for fallback products too
        if (products.length > 0) {
          const productIds = products.map(p => p._id);
          
          // Get review counts from database for these products
          const reviewCounts = await Review.aggregate([
            {
              $match: {
                productId: { $in: productIds }
              }
            },
            {
              $group: {
                _id: '$productId',
                dbReviewCount: { $sum: 1 },
                dbTotalRating: { $sum: '$rating' }
              }
            }
          ]);

          // Create a map for quick lookup
          const reviewMap = new Map();
          reviewCounts.forEach(review => {
            reviewMap.set(review._id.toString(), {
              dbReviewCount: review.dbReviewCount,
              dbTotalRating: review.dbTotalRating
            });
          });

          // Update products with combined review data
          products = products.map(product => {
            const productReviews = reviewMap.get(product._id.toString());
            
            if (productReviews) {
              // We have database reviews - calculate combined
              const initialRating = product.rating || 0;
              const initialNumReviews = product.numReviews || 0;
              const dbReviewCount = productReviews.dbReviewCount;
              const dbTotalRating = productReviews.dbTotalRating;
              
              // Formula: (initial_rating * initial_count + db_ratings_sum) / (initial_count + db_count)
              const totalRatingPoints = (initialRating * initialNumReviews) + dbTotalRating;
              const totalReviewCount = initialNumReviews + dbReviewCount;
              
              const combinedRating = totalReviewCount > 0 ? totalRatingPoints / totalReviewCount : 0;
              const combinedNumReviews = totalReviewCount;
              
              return {
                ...product,
                rating: parseFloat(combinedRating.toFixed(1)),
                numReviews: combinedNumReviews
              };
            }
            
            // No database reviews - use initial values
            return {
              ...product,
              rating: product.rating || 0,
              numReviews: product.numReviews || 0
            };
          });
        }

        return NextResponse.json({
          success: true,
          data: products,
          warning: 'Fetched without category population',
        });
      }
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
      query.subcategories = { $regex: new RegExp(`^${subcategoryPattern}$`, 'i') };
    }

    console.log('Final query:', JSON.stringify(query, null, 2));

    try {
      // Step 1: Get ALL products first (without pagination) to properly filter and sort
      const allProducts = await Product.find(query)
        .select(
          'name slug price images featured inStock stock rating numReviews category description variants subcategories',
        )
        .populate({
          path: 'category',
          select: 'name slug',
          options: { strictPopulate: false },
        })
        .sort({ createdAt: -1 });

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

       
        filteredProducts.forEach((product, index) => {
          const price = product.calculatedPrice || product.price;
          console.log(`${index + 1}. ${product.name} - Rs. ${price}`);
        });
        console.log(`==========================================\n`);
      }

      // Apply sorting on filtered products
      if (sortBy && sortBy !== 'default') {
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
      if (page && limit) {
        const pageNum = Math.max(1, Number(page));
        const limitNum = Math.max(1, Number(limit));
        const skip = (pageNum - 1) * limitNum;
        paginatedProducts = filteredProducts.slice(skip, skip + limitNum);
      }

      // Calculate combined reviews (initial + database) for paginated products
      if (paginatedProducts.length > 0) {
        const productIds = paginatedProducts.map(p => p._id);
        
        // Get review counts from database for these products
        const reviewCounts = await Review.aggregate([
          {
            $match: {
              productId: { $in: productIds }
            }
          },
          {
            $group: {
              _id: '$productId',
              dbReviewCount: { $sum: 1 },
              dbTotalRating: { $sum: '$rating' }
            }
          }
        ]);

        // Create a map for quick lookup
        const reviewMap = new Map();
        reviewCounts.forEach(review => {
          reviewMap.set(review._id.toString(), {
            dbReviewCount: review.dbReviewCount,
            dbTotalRating: review.dbTotalRating
          });
        });

        // Update products with combined review data
        paginatedProducts = paginatedProducts.map(product => {
          const productReviews = reviewMap.get(product._id.toString());
          
          if (productReviews) {
            // We have database reviews - calculate combined
            const initialRating = product.rating || 0;
            const initialNumReviews = product.numReviews || 0;
            const dbReviewCount = productReviews.dbReviewCount;
            const dbTotalRating = productReviews.dbTotalRating;
            
            // Formula: (initial_rating * initial_count + db_ratings_sum) / (initial_count + db_count)
            const totalRatingPoints = (initialRating * initialNumReviews) + dbTotalRating;
            const totalReviewCount = initialNumReviews + dbReviewCount;
            
            const combinedRating = totalReviewCount > 0 ? totalRatingPoints / totalReviewCount : 0;
            const combinedNumReviews = totalReviewCount;
            
            return {
              ...product,
              rating: parseFloat(combinedRating.toFixed(1)),
              numReviews: combinedNumReviews
            };
          }
          
          // No database reviews - use initial values
          return {
            ...product,
            rating: product.rating || 0,
            numReviews: product.numReviews || 0
          };
        });
      }

      return NextResponse.json({
        success: true,
        data: paginatedProducts,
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

      // Fallback: try without population - use same structure as main logic
      const allProducts = await Product.find(query)
        .select(
          'name slug price images featured inStock stock rating numReviews category description variants subcategories',
        )
        .sort({ createdAt: -1 });

      // Process products to calculate actual prices from variants (same logic as above)
      const processedProducts = allProducts.map((product) => {
        const productObj = product.toObject();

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

       
        filteredProducts.forEach((product, index) => {
          const price = product.calculatedPrice || product.price;
          console.log(`${index + 1}. ${product.name} - Rs. ${price}`);
        });
      }

      if (sortBy && sortBy !== 'default') {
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
      if (page && limit) {
        const pageNum = Math.max(1, Number(page));
        const limitNum = Math.max(1, Number(limit));
        const skip = (pageNum - 1) * limitNum;
        paginatedProducts = filteredProducts.slice(skip, skip + limitNum);
      }

      // Calculate combined reviews (initial + database) for paginated products (fallback)
      if (paginatedProducts.length > 0) {
        const productIds = paginatedProducts.map(p => p._id);
        
        // Get review counts from database for these products
        const reviewCounts = await Review.aggregate([
          {
            $match: {
              productId: { $in: productIds }
            }
          },
          {
            $group: {
              _id: '$productId',
              dbReviewCount: { $sum: 1 },
              dbTotalRating: { $sum: '$rating' }
            }
          }
        ]);

        // Create a map for quick lookup
        const reviewMap = new Map();
        reviewCounts.forEach(review => {
          reviewMap.set(review._id.toString(), {
            dbReviewCount: review.dbReviewCount,
            dbTotalRating: review.dbTotalRating
          });
        });

        // Update products with combined review data
        paginatedProducts = paginatedProducts.map(product => {
          const productReviews = reviewMap.get(product._id.toString());
          
          if (productReviews) {
            // We have database reviews - calculate combined
            const initialRating = product.rating || 0;
            const initialNumReviews = product.numReviews || 0;
            const dbReviewCount = productReviews.dbReviewCount;
            const dbTotalRating = productReviews.dbTotalRating;
            
            // Formula: (initial_rating * initial_count + db_ratings_sum) / (initial_count + db_count)
            const totalRatingPoints = (initialRating * initialNumReviews) + dbTotalRating;
            const totalReviewCount = initialNumReviews + dbReviewCount;
            
            const combinedRating = totalReviewCount > 0 ? totalRatingPoints / totalReviewCount : 0;
            const combinedNumReviews = totalReviewCount;
            
            return {
              ...product,
              rating: parseFloat(combinedRating.toFixed(1)),
              numReviews: combinedNumReviews
            };
          }
          
          // No database reviews - use initial values
          return {
            ...product,
            rating: product.rating || 0,
            numReviews: product.numReviews || 0
          };
        });
      }

      return NextResponse.json({
        success: true,
        data: paginatedProducts,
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

    if (error instanceof Error && error.message === 'DB timeout') {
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
      description: formData.get('description'),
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
