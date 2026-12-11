import { serializeJsonLd } from '@/lib/serializeJsonLd';
import { Suspense } from 'react';
import { headers } from 'next/headers';
import ProductsClient from './ProductsClient';
import Loading from '@/loading';
import { Metadata } from 'next';
import Link from 'next/link';
import type { Product, Category } from '@/types/product';

interface PageProps {
  searchParams: Promise<{
    category?: string;
    subcategory?: string;
    page?: string;
  }>;
}

interface ProductsResponse {
  success: boolean;
  data: Product[];
  pagination?: {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    itemsPerPage: number;
  };
}

interface CategoriesResponse {
  success: boolean;
  data: Category[];
}

// Fetch products from API (server-side)
async function getProducts(
  category?: string,
  subcategory?: string,
  page: number = 1,
): Promise<{ products: Product[]; totalPages: number; totalItems: number }> {
  try {
    const headersList = await headers();
    const host = headersList.get('host') || 'localhost:3000';
    const protocol = host.includes('localhost') ? 'http' : 'https';
    const baseUrl = `${protocol}://${host}`;

    const params = new URLSearchParams();
    params.append('page', page.toString());
    params.append('limit', '12');

    if (category && category !== 'all') {
      params.append('category', category);
    }

    if (subcategory && subcategory !== 'all') {
      params.append('subcategory', subcategory);
    }

    const res = await fetch(`${baseUrl}/api/products?${params.toString()}`, {
      next: { revalidate: 3600 }, // Cache for 1 hour
    });

    if (!res.ok) {
      return { products: [], totalPages: 1, totalItems: 0 };
    }

    const result: ProductsResponse = await res.json();

    if (!result.success || !Array.isArray(result.data)) {
      return { products: [], totalPages: 1, totalItems: 0 };
    }

    return {
      products: result.data,
      totalPages: result.pagination?.totalPages || 1,
      totalItems: result.pagination?.totalItems || 0,
    };
  } catch (error) {
    console.error('[getProducts] error:', error);
    return { products: [], totalPages: 1, totalItems: 0 };
  }
}

// Fetch categories from API (server-side)
async function getCategories(): Promise<Category[]> {
  try {
    const headersList = await headers();
    const host = headersList.get('host') || 'localhost:3000';
    const protocol = host.includes('localhost') ? 'http' : 'https';
    const baseUrl = `${protocol}://${host}`;

    const res = await fetch(`${baseUrl}/api/categories`, {
      next: { revalidate: 3600 }, // Cache for 1 hour
    });

    if (!res.ok) {
      return [];
    }

    const result: CategoriesResponse = await res.json();

    if (!result.success || !Array.isArray(result.data)) {
      return [];
    }

    return result.data;
  } catch (error) {
    console.error('[getCategories] error:', error);
    return [];
  }
}

// Generate metadata for SEO
export async function generateMetadata({ searchParams }: PageProps): Promise<Metadata> {
  const params = await searchParams;
  const category = params.category;
  const subcategory = params.subcategory;
  const page = parseInt(params.page || '1', 10);

  let title = 'Buy LED Lights Online in Pakistan | Axion Lights Shop';
  let description = 'Browse LED strip lights, aluminium profiles, neon flex, solar bollards and fiber optic kits. Indoor, outdoor and office lighting at the best prices in Pakistan.';
  let keywords = 'buy LED lights online Pakistan, LED strip light price in Pakistan, aluminium profile LED, LED neon flex, solar bollard light, fiber optic star light kit, outdoor LED lights Pakistan, office lighting Pakistan';
  const ogTitle = 'Shop LED Lighting Online | Axion Lights Pakistan';
  const ogDescription = 'Strip lights, profiles, solar, fiber optic and decorative lights, delivered across Pakistan.';

  if (category) {
    const categories = await getCategories();
    const cat = categories.find(c => c.slug === category);
    if (cat) {
      title = `${cat.name} | Axion Lights`;
      description = `Explore our ${cat.name.toLowerCase()} collection. Premium lighting solutions for your space. High-quality, energy-efficient products.`;
      keywords = `${cat.name.toLowerCase()}, ${cat.name.toLowerCase()} lighting, LED ${cat.name.toLowerCase()}, ${keywords}`;
    }
  }

  // Add pagination to title if not on first page
  if (page > 1) {
    title = `${title} - Page ${page}`;
  }

  const headersList = await headers();
  const host = headersList.get('host') || 'axionlights.com';
  const protocol = host.includes('localhost') ? 'http' : 'https';
  const baseUrl = `${protocol}://${host}`;

  // Build canonical URL
  let canonicalUrl = `${baseUrl}/products`;
  if (category) {
    // Canonical points to the clean category URL since we redirect there
    canonicalUrl = `${baseUrl}/category/${category}`;
    if (subcategory) {
      canonicalUrl += `?subcategory=${subcategory}`;
    }
  } else if (page > 1) {
    canonicalUrl += `?page=${page}`;
  }

  return {
    title,
    description,
    keywords,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: ogTitle || title,
      description: ogDescription || description,
      type: 'website',
      url: canonicalUrl,
      siteName: 'Axion Lights Pakistan',
      images: [
        {
          url: `${baseUrl}/Logo.png`,
          width: 1200,
          height: 630,
          alt: 'Axion Lights Pakistan',
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: ogTitle || title,
      description: ogDescription || description,
      images: [`${baseUrl}/Logo.png`],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-video-preview': -1,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
  };
}

// Main Server Component
export default async function ProductsPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const category = params.category;
  const subcategory = params.subcategory;
  const page = parseInt(params.page || '1', 10);

  // Fetch data on server
  const [productsData, categories] = await Promise.all([
    getProducts(category, subcategory, page),
    getCategories(),
  ]);

  // Get base URL for schema
  const headersList = await headers();
  const host = headersList.get('host') || 'axionlights.com';
  const protocol = host.includes('localhost') ? 'http' : 'https';
  const baseUrl = `${protocol}://${host}`;

  // Generate ItemList schema for SEO
  const itemListSchema = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    itemListElement: productsData.products.slice(0, 10).map((product, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      item: {
        '@type': 'Product',
        name: product.name,
        url: `${baseUrl}/product/${product.slug}`,
        image: product.images?.[0] || '',
        offers: {
          '@type': 'Offer',
          price: product.price.toFixed(2),
          priceCurrency: 'PKR',
          availability: product.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
        },
      },
    })),
  };

  // Generate BreadcrumbList schema
  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: baseUrl,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Products',
        item: `${baseUrl}/products`,
      },
    ],
  };

  // Add category to breadcrumb if present
  if (category) {
    const cat = categories.find(c => c.slug === category);
    if (cat) {
      breadcrumbSchema.itemListElement.push({
        '@type': 'ListItem',
        position: 3,
        name: cat.name,
        item: `${baseUrl}/category/${category}`,
      });
    }
  }

  return (
    <>
      {/* JSON-LD Schema for Product List */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(itemListSchema) }}
      />

      {/* JSON-LD Schema for Breadcrumbs */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbSchema) }}
      />

      {/* SEO-friendly product links (hidden but crawlable) */}
      <div className="sr-only">
        <h1>
          {category 
            ? `${categories.find(c => c.slug === category)?.name || 'Products'} - Axion Lights`
            : 'All Lighting Products - Axion Lights'
          }
        </h1>
        <p>
          Browse our collection of {productsData.totalItems} premium lighting products. 
          {category && ` Filter by ${categories.find(c => c.slug === category)?.name}.`}
        </p>
        <nav aria-label="Product links">
          <ul>
            {productsData.products.map((product) => (
              <li key={product._id}>
                <Link href={`/product/${product.slug}`}>
                  {product.name} - Rs. {product.price}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <Suspense fallback={<Loading />}>
        <ProductsClient
          key={JSON.stringify([category, subcategory, page])}
          initialProducts={productsData.products}
          initialCategories={categories}
          initialTotalPages={productsData.totalPages}
          initialPage={page}
          initialFilters={{
            category,
            subcategory,
          }}
        />
      </Suspense>
    </>
  );
}
