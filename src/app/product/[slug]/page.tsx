import ProductPageClient, { Product } from './ProductPageClient';
import { Metadata } from 'next';
import { headers } from 'next/headers';

interface PageProps {
  params: Promise<{
    slug: string;
  }>;
}

// Fetch via the existing API route — guaranteed to work in all environments
async function getProduct(slug: string): Promise<Product | null> {
  try {
    // Derive base URL from request headers (works on Vercel + localhost)
    const headersList = await headers();
    const host = headersList.get('host') || 'localhost:3000';
    const protocol = host.includes('localhost') ? 'http' : 'https';
    const baseUrl = `${protocol}://${host}`;

    const res = await fetch(`${baseUrl}/api/products/${slug}`, {
      cache: 'no-store',
    });

    if (!res.ok) return null;

    const result = await res.json();
    if (!result.success || !result.data) return null;

    const d = result.data;

    const product: Product = {
      _id: String(d._id),
      slug: d.slug,
      name: d.name,
      description: d.description || '',
      price: d.price,
      oldPrice: d.oldPrice,
      discount: d.discount,
      rating: d.rating || 0,
      numReviews: d.numReviews || 0,
      subcategories: d.subcategories || [],
      colors: d.colors || ['#ffffff'],
      sizes: d.sizes || ['Standard'],
      images: d.images || [],
      video: d.video,
      category: d.category?.slug || d.category?.name || d.category || '',
      related: [],
      stock: d.stock ?? 0,
      variants: d.variants || [],
      addons: d.addons || [],
      specifications: d.specifications || [],
      shipping: d.shipping || {},
      reviews: (d.reviews || []).map((r: {
        _id?: string;
        userId?: string;
        userName?: string;
        userEmail?: string;
        userImage?: string;
        productId?: string;
        productSlug?: string;
        rating?: number;
        comment?: string;
        images?: string[];
        createdAt?: string;
        updatedAt?: string;
      }) => ({
        _id: r._id,
        userId: String(r.userId || ''),
        userName: r.userName || '',
        userEmail: r.userEmail || '',
        userImage: r.userImage,
        productId: r.productId,
        productSlug: r.productSlug,
        rating: r.rating ?? 0,
        comment: r.comment || '',
        images: r.images,
        createdAt: r.createdAt || new Date().toISOString(),
        updatedAt: r.updatedAt,
      })),
      saleInfo: d.saleInfo
        ? {
            discountPercent: d.saleInfo.discountPercent,
            endsAt: d.saleInfo.endsAt,
            saleName: d.saleInfo.saleName,
          }
        : undefined,
    };

    return product;
  } catch (error) {
    console.error('[getProduct] error:', error);
    return null;
  }
}

// Calculate minimum price from variants (including all nested levels)
function calculateMinimumPrice(product: Product): number {
  if (!product.variants || product.variants.length === 0) {
    return product.price; // No variants, return base price
  }

  let minPrice = Infinity;
  const basePrice = product.price || 0;

  const checkOptions = (options: any[], currentPrice: number) => {
    options.forEach((option: any) => {
      const optionPrice = currentPrice + (option.priceModifier || 0);
      
      let hasNested = false;
      
      // Check sub-variants
      if (option.subVariants && Array.isArray(option.subVariants) && option.subVariants.length > 0) {
        hasNested = true;
        option.subVariants.forEach((subVariant: any) => {
          if (subVariant.options) {
            checkOptions(subVariant.options, optionPrice);
          }
        });
      }
      
      // Check sub-sub-variants
      if (option.subSubVariants && Array.isArray(option.subSubVariants) && option.subSubVariants.length > 0) {
        hasNested = true;
        option.subSubVariants.forEach((subSubVariant: any) => {
          if (subSubVariant.options) {
            checkOptions(subSubVariant.options, optionPrice);
          }
        });
      }
      
      // If no nested variants, this is a leaf node - record the price
      if (!hasNested && optionPrice > 0) {
        minPrice = Math.min(minPrice, optionPrice);
      }
    });
  };

  // Process all variants
  product.variants.forEach((variant: any) => {
    if (variant.options) {
      checkOptions(variant.options, basePrice);
    }
  });

  // Return minimum price found, or base price if no valid prices
  return minPrice !== Infinity && minPrice > 0 ? minPrice : basePrice;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug);

  if (!product) {
    return {
      title: 'Product | Axion Lighting Solutions',
      description: 'Discover premium lighting products from Axion Lighting Solutions.',
    };
  }

  const salePrice = product.saleInfo?.discountPercent
    ? product.price * (1 - product.saleInfo.discountPercent / 100)
    : product.price;

  return {
    title: `${product.name} | Axion Lighting Solutions`,
    description:
      product.description?.replace(/<[^>]+>/g, '').substring(0, 160) ||
      'Premium lighting product from Axion Lighting Solutions.',
    alternates: { canonical: `/product/${slug}` },
    openGraph: {
      title: product.name,
      description:
        product.description?.replace(/<[^>]+>/g, '').substring(0, 160) ||
        'Premium lighting product from Axion Lighting Solutions.',
      images: product.images?.[0] ? [{ url: product.images[0], alt: product.name }] : [],
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: product.name,
      description:
        product.description?.replace(/<[^>]+>/g, '').substring(0, 160) ||
        'Premium lighting product from Axion Lighting Solutions.',
      images: product.images?.[0] ? [product.images[0]] : [],
    },
    other: {
      'product:price:amount': salePrice.toString(),
      'product:price:currency': 'PKR',
      'product:availability': product.stock > 0 ? 'in stock' : 'out of stock',
      'product:condition': 'new',
      'product:retailer_item_id': product._id,
    },
  };
}

export default async function ProductPage({ params }: PageProps) {
  const { slug } = await params;
  const product = await getProduct(slug);

  // If no product found, return early without schema
  if (!product) {
    return <ProductPageClient slug={slug} initialProduct={null} />;
  }

  // Get base URL for schema
  const headersList = await headers();
  const host = headersList.get('host') || 'localhost:3000';
  const protocol = host.includes('localhost') ? 'http' : 'https';
  const baseUrl = `${protocol}://${host}`;

  // Calculate the actual minimum price from variants
  const actualPrice = calculateMinimumPrice(product);
  
  // Calculate final price with sale discount if applicable
  const salePrice = product.saleInfo?.discountPercent
    ? actualPrice * (1 - product.saleInfo.discountPercent / 100)
    : actualPrice;

  // Calculate price range for products with variants
  let priceDisplay = salePrice.toFixed(2);
  if (product.variants && product.variants.length > 0) {
    // For products with variants, show "Starting from" price
    priceDisplay = salePrice.toFixed(2);
  }

  // Build Product Schema (JSON-LD) for SEO
  const productSchema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.description?.replace(/<[^>]+>/g, '').substring(0, 500) || 'Premium lighting product from Axion Lighting Solutions.',
    image: product.images || [],
    sku: product._id,
    mpn: product._id, // Manufacturer Part Number
    brand: {
      '@type': 'Brand',
      name: 'Axion Lighting Solutions',
    },
    offers: {
      '@type': 'Offer',
      url: `${baseUrl}/product/${slug}`,
      priceCurrency: 'PKR',
      price: priceDisplay,
      priceValidUntil: product.saleInfo?.endsAt || undefined,
      itemCondition: 'https://schema.org/NewCondition',
      availability: product.stock > 0 
        ? 'https://schema.org/InStock' 
        : 'https://schema.org/OutOfStock',
      seller: {
        '@type': 'Organization',
        name: 'Axion Lighting Solutions',
        url: baseUrl,
      },
    },
    // Add aggregate rating if reviews exist
    ...(product.numReviews > 0 && {
      aggregateRating: {
        '@type': 'AggregateRating',
        ratingValue: product.rating.toFixed(1),
        reviewCount: product.numReviews,
        bestRating: 5,
        worstRating: 1,
      },
    }),
    // Add individual reviews if they exist
    ...(product.reviews && product.reviews.length > 0 && {
      review: product.reviews.slice(0, 10).map((review) => ({
        '@type': 'Review',
        reviewRating: {
          '@type': 'Rating',
          ratingValue: review.rating,
          bestRating: 5,
          worstRating: 1,
        },
        author: {
          '@type': 'Person',
          name: review.userName,
        },
        datePublished: review.createdAt,
        reviewBody: review.comment,
      })),
    }),
  };

  return (
    <>
      {/* JSON-LD Product Schema for SEO */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema) }}
      />
      
      {/* Product Page Component */}
      <ProductPageClient slug={slug} initialProduct={product} />
    </>
  );
}
