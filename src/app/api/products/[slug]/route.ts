import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Product from '@/models/Products';
import Sale from '@/models/Sale';
import Review from '@/models/Review';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    // Enhanced connection with retry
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
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    }

    const { slug } = await params;
    
    if (!slug || slug === 'undefined' || slug === 'null') {
      return NextResponse.json(
        { success: false, error: 'Valid product slug is required' },
        { status: 400 }
      );
    }

    try {
      // Try with population first
      const product = await Product.findOne({ slug })
        .populate({
          path: 'category',
          select: 'name slug',
          options: { strictPopulate: false }
        });

      if (!product) {
        return NextResponse.json(
          { success: false, error: 'Product not found' },
          { status: 404 }
        );
      }

      // Get active sale
      const now = new Date();
      const saleQuery: {
        active: boolean;
        $or: Array<{
          productIds?: string;
          categorySlugs?: string;
        }>;
        endsAt: { $gt: Date };
      } = {
        active: true,
        $or: [
          { productIds: product._id.toString() }
        ],
        endsAt: { $gt: now }
      };

      // Only add categorySlugs condition if category is populated and has a slug
      if (product.category && typeof product.category === 'object' && 'slug' in product.category) {
        saleQuery.$or.push({ categorySlugs: product.category.slug as string });
      }

      const sale = await Sale.findOne(saleQuery).sort({ createdAt: -1 });

      const productData = product.toObject();
      
      // Calculate combined reviews (initial + database) for this product
      // Get review counts from database for this product
      const reviewStats = await Review.aggregate([
        {
          $match: {
            productId: productData._id.toString()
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

      // Debug logging
      console.log('=== SINGLE PRODUCT API DEBUG ===');
      console.log('Product:', productData.name);
      console.log('Initial rating/numReviews:', {
        rating: productData.rating || 0,
        numReviews: productData.numReviews || 0
      });
      
      // Update product with combined review data
      if (reviewStats.length > 0) {
        const reviewStat = reviewStats[0];
        const initialRating = productData.rating || 0;
        const initialNumReviews = productData.numReviews || 0;
        const dbReviewCount = reviewStat.dbReviewCount;
        const dbTotalRating = reviewStat.dbTotalRating;
        
        console.log('Database reviews:', {
          dbReviewCount,
          dbTotalRating
        });
        
        // Formula: (initial_rating * initial_count + db_ratings_sum) / (initial_count + db_count)
        const totalRatingPoints = (initialRating * initialNumReviews) + dbTotalRating;
        const totalReviewCount = initialNumReviews + dbReviewCount;
        
        const combinedRating = totalReviewCount > 0 ? totalRatingPoints / totalReviewCount : 0;
        const combinedNumReviews = totalReviewCount;
        
        console.log('Combined result:', {
          combinedRating: parseFloat(combinedRating.toFixed(1)),
          combinedNumReviews
        });
        
        productData.rating = parseFloat(combinedRating.toFixed(1));
        productData.numReviews = combinedNumReviews;
      } else {
        // No database reviews - use initial values
        console.log('No database reviews found');
        productData.rating = productData.rating || 0;
        productData.numReviews = productData.numReviews || 0;
      }
      
      console.log('Final product data:', {
        rating: productData.rating,
        numReviews: productData.numReviews
      });
      console.log('==============================');
      
      // Add sale info to product if applicable
      if (sale) {
        productData.saleInfo = {
          discountPercent: sale.discountPercent || 0,
          endsAt: sale.endsAt,
          saleName: sale.name,
          appliesToVariants: true
        };
        productData.discount = sale.discountPercent;
      }
      
      // Ensure consistent data structure for QuickView
      const transformedProduct = {
        ...productData,
        // Add default values for missing properties
        inStock: productData.inStock !== undefined ? productData.inStock : true,
        stock: productData.stock !== undefined ? productData.stock : 100,
        saleInfo: productData.saleInfo || null
      };

      return NextResponse.json({
        success: true,
        data: transformedProduct,
      });
    } catch (populationError) {
      console.warn('Population failed, trying without:', populationError);
      
      // Fallback: try without population
      const product = await Product.findOne({ slug });

      if (!product) {
        return NextResponse.json(
          { success: false, error: 'Product not found' },
          { status: 404 }
        );
      }

      const productData = product.toObject();
      
      // Calculate combined reviews (initial + database) for this product (fallback)
      // Get review counts from database for this product
      const reviewStats = await Review.aggregate([
        {
          $match: {
            productId: productData._id.toString()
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

      // Update product with combined review data
      if (reviewStats.length > 0) {
        const reviewStat = reviewStats[0];
        const initialRating = productData.rating || 0;
        const initialNumReviews = productData.numReviews || 0;
        const dbReviewCount = reviewStat.dbReviewCount;
        const dbTotalRating = reviewStat.dbTotalRating;
        
        // Formula: (initial_rating * initial_count + db_ratings_sum) / (initial_count + db_count)
        const totalRatingPoints = (initialRating * initialNumReviews) + dbTotalRating;
        const totalReviewCount = initialNumReviews + dbReviewCount;
        
        const combinedRating = totalReviewCount > 0 ? totalRatingPoints / totalReviewCount : 0;
        const combinedNumReviews = totalReviewCount;
        
        productData.rating = parseFloat(combinedRating.toFixed(1));
        productData.numReviews = combinedNumReviews;
      } else {
        // No database reviews - use initial values
        productData.rating = productData.rating || 0;
        productData.numReviews = productData.numReviews || 0;
      }
      
      // Ensure consistent data structure for QuickView
      const transformedProduct = {
        ...productData,
        // Add default values for missing properties
        inStock: productData.inStock !== undefined ? productData.inStock : true,
        stock: productData.stock !== undefined ? productData.stock : 100
      };

      return NextResponse.json({
        success: true,
        data: transformedProduct,
        warning: 'Fetched without category population due to error'
      });
    }
  } catch (error) {
    console.error('Error fetching product:', error);
    
    if (error instanceof Error && error.message === 'DB timeout') {
      return NextResponse.json(
        { success: false, error: 'Database connection timeout. Please try again.' },
        { status: 504 },
      );
    }

    return NextResponse.json(
      { success: false, error: 'Failed to fetch product. Please check your connection and try again.' },
      { status: 500 },
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    await dbConnect();
    const { slug } = await params;
    const formData = await request.formData();

    // Only include fields that are present in formData
    const updateData: Partial<{
      name: string | undefined | null;
      price: number | undefined | null;
      description: string | undefined | null;
      stock: number | undefined | null;
      featured: boolean | undefined | null;
      images: string[] | undefined | null;
      colors: string[] | undefined | null;
    }> = {};
    if (formData.has('name')) updateData.name = formData.get('name') as string;
    if (formData.has('price')) updateData.price = Number(formData.get('price'));
    if (formData.has('description')) {
      const description = formData.get('description') as string;
      // Ensure the HTML content is properly sanitized (you may want to add a sanitization library)
      updateData.description = description;
    }
    if (formData.has('stock')) updateData.stock = Number(formData.get('stock'));
    if (formData.has('featured')) updateData.featured = formData.get('featured') === 'true';
    const images = formData.getAll('images');
    if (images && images.length > 0) updateData.images = images as string[];
    const colors = formData.getAll('colors');
    if (colors && colors.length > 0) updateData.colors = colors as string[];

    const product = await Product.findOneAndUpdate(
      { slug },
      updateData,
      { new: true }
    ).populate('category', 'name slug');

    if (!product) {
      return NextResponse.json(
        { success: false, error: 'Product not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: product.toObject(),
    });
  } catch (error) {
    console.error('Error updating product:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update product' },
      { status: 500 },
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    await dbConnect();
    const { slug } = await params;
    const product = await Product.findOneAndDelete({ slug });

    if (!product) {
      return NextResponse.json(
        { success: false, error: 'Product not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Product deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting product:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete product' },
      { status: 500 },
    );
  }
}