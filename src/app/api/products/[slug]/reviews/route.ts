import { auth } from '@/lib/auth';
import { unauthorized } from '@/lib/adminAuth';
import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Product from '@/models/Products';
import Review from '@/models/Review';
interface ReviewType {
  userId: string;
  userName: string;
  userEmail: string;
  userImage?: string;
  productId: string;
  productSlug: string;
  rating: number;
  comment: string;
  images?: string[];
}
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) return unauthorized();
  const { id: userId, email: userEmail, image: userImage } = session.user;
  const userName = session.user.name || 'Customer';

  try {
    await dbConnect();
    
    const { rating, comment, images } = await request.json();
    
    if (!userEmail || !Number.isInteger(rating) || typeof comment !== 'string' || !comment.trim()) {
      return NextResponse.json(
        { success: false, error: 'All required fields must be provided' },
        { status: 400 }
      );
    }
    
    // Validate images array if provided
    if (images && !Array.isArray(images)) {
      return NextResponse.json(
        { success: false, error: 'Images must be an array' },
        { status: 400 }
      );
    }

    if (rating < 1 || rating > 5) {
      return NextResponse.json(
        { success: false, error: 'Rating must be between 1 and 5' },
        { status: 400 }
      );
    }

    const { slug } = await params;
    const product = await Product.findOne({ slug });
    
    if (!product) {
      return NextResponse.json(
        { success: false, error: 'Product not found' },
        { status: 404 }
      );
    }

    // Check if user already reviewed this product
    const existingReview = await Review.findOne({ 
      userId, 
      productId: product._id 
    });

    if (existingReview) {
      return NextResponse.json(
        { success: false, error: 'You have already reviewed this product' },
        { status: 400 }
      );
    }

    // Create new review in Review collection
    const reviewData: ReviewType = {
      userId,
      userName,
      userEmail,
      userImage: userImage || '',
      productId: product._id.toString(),
      productSlug: slug,
      rating: Number(rating),
      comment,
    };

    // Only add images if they exist and are valid
    if (Array.isArray(images) && images.length > 0) {
      reviewData.images = images.filter(img => typeof img === 'string' && img.trim() !== '');
    } else {
      reviewData.images = [];
    }

    const newReview = await Review.create(reviewData);

    // Note: We do NOT update product.rating and product.numReviews here
    // The initial values in the product document represent baseline ratings (e.g., from social media)
    // The combined rating (initial + database reviews) is calculated in the GET endpoint
    // This ensures initial ratings are never lost

    return NextResponse.json({
      success: true,
      message: 'Review added successfully',
      data: newReview
    });

  } catch (error) {
    console.error('Error adding review:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to add review' },
      { status: 500 }
    );
  }
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    await dbConnect();
    
    const { slug } = await params;

    // Find the product by slug
    const product = await Product.findOne({ slug });
    if (!product) {
      return NextResponse.json(
        { success: false, error: 'Product not found' },
        { status: 404 }
      );
    }

    // Get all reviews for this product, sorted by newest first
    const reviews = await Review.find({ productId: product._id })
      .select('-userEmail -userId')
      .sort({ createdAt: -1 })
      .lean();

    // Ensure each review has an images array, even if empty
    const reviewsWithImages = reviews.map(review => ({
      ...review,
      images: Array.isArray(review.images) ? review.images : []
    }));

    // Get the product's initial rating info (manual ratings from social media, etc.)
    const initialRating = product.rating || 0;
    const initialNumReviews = product.numReviews || 0;

    console.log('=== REVIEW CALCULATION DEBUG ===');
    console.log('Product:', product.name);
    console.log('Initial values from DB:', { initialRating, initialNumReviews });

    // Calculate rating from database reviews
    const dbReviewsCount = reviews.length;
    const dbTotalRating = reviews.reduce((sum, review) => sum + review.rating, 0);
    
    console.log('Database reviews:', { dbReviewsCount, dbTotalRating });
    
    let finalRating: number;
    let finalNumReviews: number;

    if (dbReviewsCount > 0) {
      // We have database reviews - calculate combined rating
      // Formula: (initial_rating * initial_count + db_ratings_sum) / (initial_count + db_count)
      const totalRatingPoints = (initialRating * initialNumReviews) + dbTotalRating;
      const totalReviewCount = initialNumReviews + dbReviewsCount;
      
      finalRating = totalReviewCount > 0 ? totalRatingPoints / totalReviewCount : 0;
      finalNumReviews = totalReviewCount;
      
      console.log('Calculation:', {
        totalRatingPoints,
        totalReviewCount,
        finalRating,
        finalNumReviews
      });
    } else {
      // No database reviews yet - use initial values
      finalRating = initialRating;
      finalNumReviews = initialNumReviews;
      console.log('No DB reviews, using initial values');
    }
    
    console.log('Final values:', { finalRating, finalNumReviews });
    console.log('================================');

    return NextResponse.json({
      success: true,
      data: {
        reviews: reviewsWithImages,
        rating: finalRating,
        numReviews: finalNumReviews,
      },
    });

  } catch (error) {
    console.error('Error fetching reviews:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch reviews' },
      { status: 500 }
    );
  }
}
