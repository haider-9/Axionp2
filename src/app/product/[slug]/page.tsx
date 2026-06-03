import ProductPageClient, { Product } from './ProductPageClient';
import { Metadata } from 'next';
import dbConnect from '@/lib/db';
import ProductModel from '@/models/Products';
import Sale from '@/models/Sale';

interface PageProps {
  params: Promise<{
    slug: string;
  }>;
}

// Maps raw mongoose doc (same shape as API response) into the Product interface
// Uses exact same field mapping the original client fetcheproduct() used
function mapProduct(productData: Record<string, unknown>, sale: Record<string, unknown> | null): Product {
  const category = productData.category as Record<string, unknown> | string | null;

  return {
    _id: String(productData._id),
    slug: String(productData.slug || ''),
    name: String(productData.name || ''),
    description: String(productData.description || ''),
    price: Number(productData.price) || 0,
    oldPrice: productData.oldPrice != null ? Number(productData.oldPrice) : undefined,
    discount: productData.discount != null ? Number(productData.discount) : undefined,
    rating: Number(productData.rating) || 0,
    numReviews: Number(productData.numReviews) || 0,
    subcategories: (productData.subcategories as string[]) || [],
    colors: (productData.colors as string[]) || ['#ffffff'],
    sizes: (productData.sizes as string[]) || ['Standard'],
    images: (productData.images as string[]) || [],
    video: productData.video as string | undefined,
    // same logic as original: category?.slug || category?.name || category || ''
    category:
      category && typeof category === 'object'
        ? String((category.slug as string) || (category.name as string) || '')
        : String(category || ''),
    related: [],
    stock: productData.stock != null ? Number(productData.stock) : 0,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    variants: (productData.variants as any) || [],
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    addons: (productData.addons as any) || [],
    specifications: (productData.specifications as { name: string; value: string }[]) || [],
    shipping: (productData.shipping as Product['shipping']) || {},
    reviews: ((productData.reviews as unknown[]) || []).map((r) => {
      const rev = r as Record<string, unknown>;
      return {
        userId: String(rev.userId || ''),
        userName: String(rev.userName || ''),
        userEmail: String(rev.userEmail || ''),
        userImage: rev.userImage as string | undefined,
        rating: Number(rev.rating) || 0,
        comment: String(rev.comment || ''),
        images: rev.images as string[] | undefined,
        createdAt: rev.createdAt
          ? new Date(rev.createdAt as string | Date).toISOString()
          : new Date().toISOString(),
      };
    }),
    saleInfo: sale
      ? {
          discountPercent: Number(sale.discountPercent) || 0,
          endsAt: new Date(sale.endsAt as string | Date).toISOString(),
          saleName: String(sale.name || ''),
        }
      : undefined,
  };
}

async function getProduct(slug: string): Promise<Product | null> {
  try {
    await dbConnect();

    const doc = await ProductModel.findOne({ slug })
      .populate({ path: 'category', select: 'name slug', options: { strictPopulate: false } })
      .lean();

    if (!doc) return null;

    const raw = doc as unknown as Record<string, unknown>;

    // Find active sale — same logic as API route
    const now = new Date();
    const categorySlug =
      raw.category && typeof raw.category === 'object'
        ? String((raw.category as Record<string, unknown>).slug || '')
        : '';

    const saleDoc = await Sale.findOne({
      active: true,
      $or: [
        { productIds: String(raw._id) },
        ...(categorySlug ? [{ categorySlugs: categorySlug }] : []),
      ],
      endsAt: { $gt: now },
    })
      .sort({ createdAt: -1 })
      .lean();

    return mapProduct(raw, saleDoc as Record<string, unknown> | null);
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
  return <ProductPageClient slug={slug} initialProduct={product} />;
}
