import { serializeJsonLd } from '@/lib/serializeJsonLd';
import { Suspense } from 'react';
import { headers } from 'next/headers';
import { notFound, redirect } from 'next/navigation';
import { Metadata } from 'next';
import Link from 'next/link';
import ProductsClient from '@/app/products/ProductsClient';
import Loading from '@/loading';
import type { Product, Category } from '@/types/product';

interface PageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ subcategory?: string; page?: string; category?: string }>;
}

interface CategoryData {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  image?: string;
  subcategories?: string[];
  metaTitle?: string;
  metaDescription?: string;
  metaKeywords?: string;
}

// Fetch category by slug
async function getCategory(slug: string, baseUrl: string): Promise<CategoryData | null> {
  try {
    const res = await fetch(`${baseUrl}/api/categories/${slug}`, {
      next: { revalidate: 3600 },
    });
    if (!res.ok) return null;
    const result = await res.json();
    return result.success ? result.data : null;
  } catch {
    return null;
  }
}

// Fetch products filtered by category slug
async function getCategoryProducts(
  categorySlug: string,
  subcategory: string | undefined,
  page: number,
  baseUrl: string,
): Promise<{ products: Product[]; totalPages: number; totalItems: number }> {
  try {
    const params = new URLSearchParams();
    params.append('category', categorySlug);
    params.append('page', page.toString());
    params.append('limit', '12');
    if (subcategory) params.append('subcategory', subcategory);

    const res = await fetch(`${baseUrl}/api/products?${params.toString()}`, {
      next: { revalidate: 3600 },
    });
    if (!res.ok) return { products: [], totalPages: 1, totalItems: 0 };

    const result = await res.json();
    if (!result.success || !Array.isArray(result.data)) {
      return { products: [], totalPages: 1, totalItems: 0 };
    }

    return {
      products: result.data,
      totalPages: result.pagination?.totalPages || 1,
      totalItems: result.pagination?.totalItems || 0,
    };
  } catch {
    return { products: [], totalPages: 1, totalItems: 0 };
  }
}

// Fetch all categories (for sidebar/filters)
async function getAllCategories(baseUrl: string): Promise<Category[]> {
  try {
    const res = await fetch(`${baseUrl}/api/categories`, {
      next: { revalidate: 3600 },
    });
    if (!res.ok) return [];
    const result = await res.json();
    return result.success ? result.data : [];
  } catch {
    return [];
  }
}

// Generate metadata using category SEO fields with fallbacks
export async function generateMetadata({ params, searchParams }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const { page: pageParam } = await searchParams;
  const page = parseInt(pageParam || '1', 10);

  const headersList = await headers();
  const host = headersList.get('host') || 'axionlights.com';
  const protocol = host.includes('localhost') ? 'http' : 'https';
  const baseUrl = `${protocol}://${host}`;

  const category = await getCategory(slug, baseUrl);

  if (!category) {
    return {
      title: 'Category Not Found | Axion Lights',
      description: 'The requested category could not be found.',
    };
  }

  // Use custom SEO fields if set, otherwise fall back to name/description
  const title = category.metaTitle
    ? (page > 1 ? `${category.metaTitle} — Page ${page}` : category.metaTitle)
    : (page > 1
        ? `${category.name} Lights in Pakistan — Page ${page} | Axion Lights`
        : `${category.name} Lights in Pakistan | Axion Lights`);

  const description = category.metaDescription
    || category.description
    || `Shop ${category.name.toLowerCase()} from Axion Lights Pakistan. Premium LED lighting solutions with fast delivery across Pakistan.`;

  const keywords = category.metaKeywords
    || `${category.name.toLowerCase()} Pakistan, ${category.name.toLowerCase()} LED lights, buy ${category.name.toLowerCase()} Pakistan, Axion Lights`;

  const canonicalUrl = page > 1
    ? `https://axionlights.com/category/${slug}?page=${page}`
    : `https://axionlights.com/category/${slug}`;

  return {
    title,
    description,
    keywords,
    alternates: { canonical: canonicalUrl },
    openGraph: {
      title,
      description,
      type: 'website',
      url: canonicalUrl,
      siteName: 'Axion Lights Pakistan',
      images: category.image
        ? [{ url: category.image, width: 1200, height: 630, alt: category.name }]
        : [{ url: `${baseUrl}/Logo.png`, width: 1200, height: 630, alt: 'Axion Lights Pakistan' }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: category.image ? [category.image] : [`${baseUrl}/Logo.png`],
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

// Server Component
export default async function CategoryPage({ params, searchParams }: PageProps) {
  const { slug } = await params;
  const { subcategory, page: pageParam, category: categoryParam } = await searchParams;
  const page = parseInt(pageParam || '1', 10);

  const headersList = await headers();
  const host = headersList.get('host') || 'axionlights.com';
  const protocol = host.includes('localhost') ? 'http' : 'https';
  const baseUrl = `${protocol}://${host}`;

  // Strip ?category= param if it leaked through — redirect to clean URL
  if (categoryParam) {
    const cleanUrl = subcategory
      ? `${baseUrl}/category/${slug}?subcategory=${encodeURIComponent(subcategory)}`
      : `${baseUrl}/category/${slug}`;
    return redirect(cleanUrl);
  }

  // Fetch category, products and all categories in parallel
  const [category, productsData, allCategories] = await Promise.all([
    getCategory(slug, baseUrl),
    getCategoryProducts(slug, subcategory, page, baseUrl),
    getAllCategories(baseUrl),
  ]);

  if (!category) notFound();

  // JSON-LD schemas
  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${baseUrl}` },
      { '@type': 'ListItem', position: 2, name: 'Categories', item: `${baseUrl}/category` },
      { '@type': 'ListItem', position: 3, name: category.name, item: `${baseUrl}/category/${slug}` },
    ],
  };

  const itemListSchema = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: `${category.name} — Axion Lights`,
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
          availability: product.stock > 0
            ? 'https://schema.org/InStock'
            : 'https://schema.org/OutOfStock',
        },
      },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(itemListSchema) }}
      />

      {/* SEO-visible headings and links for crawlers */}
      <div className="sr-only">
        <h1>{category.name} — Axion Lights Pakistan</h1>
        {category.description && <p>{category.description}</p>}
        <nav aria-label="Product links">
          <ul>
            {productsData.products.map((product) => (
              <li key={product._id}>
                <Link href={`/product/${product.slug}`}>
                  {product.name} — Rs. {product.price}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      {/* Reuse existing ProductsClient — same UI, pre-filtered by this category */}
      <Suspense fallback={<Loading />}>
        <ProductsClient
          key={JSON.stringify([slug, subcategory, page])}
          initialProducts={productsData.products}
          initialCategories={allCategories}
          initialTotalPages={productsData.totalPages}
          initialPage={page}
          initialFilters={{
            category: slug,
            subcategory,
          }}
          pageTitle={category.name}
        />
      </Suspense>
    </>
  );
}
