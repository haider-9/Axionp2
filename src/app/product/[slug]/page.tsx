import { sanitizeRichText } from '@/lib/sanitizeRichText';
import { serializeJsonLd } from '@/lib/serializeJsonLd';
import ProductPageClient, { Product } from './ProductPageClient';
import { Metadata } from 'next';
import { headers } from 'next/headers';
import { generateProductSchema, shouldUseProductGroup, getVariantCount } from '@/lib/generateProductGroupSchema';
import { getLeafPriceRange } from '@/lib/variantLeafCombinations';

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
      next: { revalidate: 3600 }, // Cache for 1 hour
    });

    if (!res.ok) return null;

    const result = await res.json();
    if (!result.success || !result.data) return null;

    const d = result.data;

    const product: Product = {
      _id: String(d._id),
      slug: d.slug,
      name: d.name,
      description: sanitizeRichText(d.description || ''),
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
      // Include meta fields for SEO
      metaTitle: d.metaTitle,
      metaDescription: d.metaDescription,
      metaKeywords: d.metaKeywords,
    };

    return product;
  } catch (error) {
    console.error('[getProduct] error:', error);
    return null;
  }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug);

  if (!product) {
    return {
      title: 'Product | Axion Lights',
      description: 'Discover premium lighting products from Axion Lights.',
    };
  }

  // Get minimum price from leaf variants or base price
  const priceRange = getLeafPriceRange(product);
  const minPrice = priceRange.min;

  const salePrice = product.saleInfo?.discountPercent
    ? minPrice * (1 - product.saleInfo.discountPercent / 100)
    : minPrice;

  const metaTitle = product.metaTitle || `${product.name} | Axion Lights`;
  const metaDescription = product.metaDescription ||
    product.description?.replace(/<[^>]+>/g, '').substring(0, 160) ||
    'Premium lighting product from Axion Lights.';
  const metaKeywords = product.metaKeywords ||
    `${product.name}, lighting, LED, Axion Lights`;

  return {
    title: metaTitle,
    description: metaDescription,
    keywords: metaKeywords,
    alternates: { canonical: `/product/${slug}` },
    openGraph: {
      title: metaTitle,
      description: metaDescription,
      images: product.images?.[0] ? [{ url: product.images[0], alt: product.name }] : [],
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: metaTitle,
      description: metaDescription,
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

  // Generate appropriate schema (ProductGroup or single Product) based on variants
  const productSchema = generateProductSchema(product, baseUrl);

  // Add reviews to schema if they exist (for both ProductGroup and single Product)
  if (product.reviews && product.reviews.length > 0) {
    const reviewsSchema = product.reviews.slice(0, 10).map((review) => ({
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
    }));

    // Add reviews to schema
    if ('@type' in productSchema) {
      if (productSchema['@type'] === 'ProductGroup') {
        // For ProductGroup, reviews are already added via aggregateRating in generator
        // Add individual reviews at ProductGroup level
        (productSchema as any).review = reviewsSchema;
      } else if (productSchema['@type'] === 'Product') {
        // For single Product, add reviews
        (productSchema as any).review = reviewsSchema;
      }
    }
  }

  return (
    <>
      {/* JSON-LD Schema for SEO (ProductGroup or Product based on variants) */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(productSchema) }}
      />
      
      {/* Product Page Component */}
      <ProductPageClient slug={slug} initialProduct={product} />
    </>
  );
}
