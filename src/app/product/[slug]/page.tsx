import ProductPageClient from './ProductPageClient';
import { Metadata } from 'next';
import React from 'react';

interface PageProps {
  params: Promise<{
    slug: string;
  }>;
}

// Generate metadata for the product
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;

  try {
    // Fetch the product data
    const response = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/api/products/${slug}`, {
      cache: 'no-store'
    });

    if (response.ok) {
      const result = await response.json();
      const product = result.success ? result.data : null;

      if (product) {
        // Calculate price display
        const salePrice = product.saleInfo?.discountPercent
          ? product.price * (1 - product.saleInfo.discountPercent / 100)
          : product.price;

        return {
          title: `${product.name} | Axion Lighting Solutions`,
          description: product.description?.replace(/<[^>]+>/g, '').substring(0, 160) || 'Premium lighting product from Axion Lighting Solutions.',
          alternates: {
            canonical: `/product/${slug}`,
          },
          openGraph: {
            title: product.name,
            description: product.description?.replace(/<[^>]+>/g, '').substring(0, 160) || 'Premium lighting product from Axion Lighting Solutions.',
            images: product.images?.[0] ? [{ url: product.images[0], alt: product.name }] : [],
            type: 'website',
          },
          twitter: {
            card: 'summary_large_image',
            title: product.name,
            description: product.description?.replace(/<[^>]+>/g, '').substring(0, 160) || 'Premium lighting product from Axion Lighting Solutions.',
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
    }
  } catch (error) {
    console.error('Error fetching product for metadata:', error);
  }

  // Fallback metadata
  return {
    title: 'Product | Axion Lighting Solutions',
    description: 'Discover premium lighting products from Axion Lighting Solutions.',
  };
}

const ProductPage = async ({ params }: PageProps) => {
  const { slug } = await params;
  return <ProductPageClient slug={slug} />;
};

export default ProductPage;