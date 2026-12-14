// Schema.org ProductGroup JSON-LD generator for products with hierarchical variants
// Conforms to Schema.org ProductGroup specification and Google's Product structured data guidelines

import { getLeafVariantCombinations, type LeafVariantCombination } from './variantLeafCombinations';

interface Product {
  _id: string;
  name: string;
  slug: string;
  price: number;
  stock?: number;
  saleInfo?: { discountPercent?: number; endsAt?: string };
  description: string;
  images: string[];
  rating?: number;
  numReviews?: number;
  variants?: Parameters<typeof getLeafVariantCombinations>[0]['variants'];
  category?: string | { name: string; slug: string };
}

export function getOfferPrice(price: number, sale: Product['saleInfo']) {
  const active = sale?.endsAt && Date.parse(sale.endsAt) > Date.now();
  return active ? price * (1 - (sale.discountPercent ?? 0) / 100) : price;
}

interface ProductGroupSchema {
  '@context': string;
  '@type': string;
  productGroupID: string;
  name: string;
  description: string;
  category?: string;
  brand: {
    '@type': string;
    name: string;
  };
  image: string[];
  variesBy: string[];
  hasVariant: ProductSchema[];
  offers?: Omit<ProductSchema['offers'], 'price'> & {
    lowPrice: string;
    highPrice: string;
    offerCount: number;
  };
  aggregateRating?: {
    '@type': string;
    ratingValue: string;
    reviewCount: number;
    bestRating: number;
    worstRating: number;
  };
}

interface ProductSchema {
  '@type': string;
  name: string;
  sku: string;
  image: string;
  description: string;
  brand: {
    '@type': string;
    name: string;
  };
  additionalProperty: Array<{
    '@type': string;
    name: string;
    value: string;
  }>;
  aggregateRating?: ProductGroupSchema['aggregateRating'];
  offers: {
    '@type': string;
    price: string;
    priceCurrency: string;
    availability: string;
    url: string;
    seller: {
      '@type': string;
      name: string;
    };
  };
}

/**
 * Extracts unique attribute names (variesBy) from all leaf combinations
 */
function extractVariesByAttributes(
  leafCombinations: LeafVariantCombination[],
): string[] {
  const attributeNames = new Set<string>();

  leafCombinations.forEach((combination) => {
    combination.attributes.forEach((attr) => {
      attributeNames.add(attr.variantName);
    });
  });

  return Array.from(attributeNames);
}

/**
 * Generates additionalProperty array from combination attributes
 */
function generateAdditionalProperties(
  attributes: Array<{ variantName: string; optionLabel: string; level: number }>,
): Array<{ '@type': string; name: string; value: string }> {
  return attributes.map((attr) => ({
    '@type': 'PropertyValue',
    name: attr.variantName,
    value: attr.optionLabel,
  }));
}

/**
 * Generates a full product name with all attributes appended
 * Example: "LED Strip Light - 5m - RGB - Smart"
 */
function generateFullProductName(
  baseName: string,
  attributes: Array<{ variantName: string; optionLabel: string; level: number }>,
): string {
  if (attributes.length === 0) {
    return baseName;
  }

  const attributeLabels = attributes.map((attr) => attr.optionLabel);
  return `${baseName} ${attributeLabels.join(' ')}`;
}

/**
 * Strips HTML tags from description for schema
 */
function stripHtml(html: string): string {
  return html.replace(/<[^>]+>/g, '').replace(/&[a-z]+;/gi, '').trim();
}

/**
 * Generates Schema.org availability URL based on stock
 */
function getAvailability(stock: number): string {
  return stock > 0
    ? 'https://schema.org/InStock'
    : 'https://schema.org/OutOfStock';
}

/**
 * Generates a complete Schema.org ProductGroup JSON-LD structure
 * for products with hierarchical variants.
 *
 * @param product - Product with variants from database
 * @param baseUrl - Base URL for product pages (e.g., https://axionlights.com)
 * @returns ProductGroup schema object ready for JSON-LD
 */
export function generateProductGroupSchema(
  product: Product,
  baseUrl: string,
): ProductGroupSchema | null {
  // Get all leaf variant combinations
  const leafCombinations = getLeafVariantCombinations(product);

  // If no variants or only one combination, don't use ProductGroup
  // (caller should use single Product schema instead)
  if (leafCombinations.length <= 1) {
    return null;
  }

  // Extract unique attribute names for variesBy
  const variesBy = extractVariesByAttributes(leafCombinations);

  // Strip HTML from description
  const cleanDescription = product.description
    ? stripHtml(product.description).substring(0, 500)
    : `Premium lighting product from Axion Lights.`;

  // Build individual Product schemas for each leaf combination
  const hasVariant: ProductSchema[] = leafCombinations.map((combination) => {
    // Generate full product name with attributes
    const fullName = generateFullProductName(product.name, combination.attributes);

    // Generate additional properties from attributes
    const additionalProperty = generateAdditionalProperties(combination.attributes);

    // Generate product URL (all variants share same product page)
    const productUrl = `${baseUrl}/product/${product.slug}`;

    return {
      '@type': 'Product',
      name: fullName,
      sku: combination.sku,
      image: combination.image || product.images[0] || '',
      description: cleanDescription,
      brand: {
        '@type': 'Brand',
        name: 'Axion Lights',
      },
      additionalProperty: additionalProperty,
      offers: {
        '@type': 'Offer',
        price: getOfferPrice(combination.price, product.saleInfo).toFixed(2),
        priceCurrency: 'PKR',
        availability: getAvailability(combination.stock),
        url: productUrl,
        seller: {
          '@type': 'Organization',
          name: 'Axion Lights',
        },
      },
    };
  });

  // Helper — extract category name safely from either string or object
  const categoryName = typeof product.category === 'string'
    ? product.category
    : product.category?.name || '';

  // Build the main ProductGroup schema
  const productGroupSchema: ProductGroupSchema = {
    '@context': 'https://schema.org',
    '@type': 'ProductGroup',
    productGroupID: product._id,
    name: product.name,
    description: cleanDescription,
    ...(categoryName && { category: categoryName }),
    brand: {
      '@type': 'Brand',
      name: 'Axion Lights',
    },
    image: product.images || [],
    variesBy: variesBy,
    hasVariant: hasVariant,
  };

  // Add aggregate rating if available
  if (product.numReviews && product.numReviews > 0 && product.rating) {
    productGroupSchema.aggregateRating = {
      '@type': 'AggregateRating',
      ratingValue: product.rating.toFixed(1),
      reviewCount: product.numReviews,
      bestRating: 5,
      worstRating: 1,
    };
  }

  // Add aggregate offer with price range for the product group
  const prices = leafCombinations.map(({ price }) => getOfferPrice(price, product.saleInfo));
  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);
  const hasStock = leafCombinations.some(c => c.stock > 0);
  
  productGroupSchema.offers = {
    '@type': 'AggregateOffer',
    lowPrice: minPrice.toFixed(2),
    highPrice: maxPrice.toFixed(2),
    priceCurrency: 'PKR',
    availability: hasStock 
      ? 'https://schema.org/InStock' 
      : 'https://schema.org/OutOfStock',
    offerCount: leafCombinations.length,
    url: `${baseUrl}/product/${product.slug}`,
    seller: {
      '@type': 'Organization',
      name: 'Axion Lights',
    },
  };

  return productGroupSchema;
}

/**
 * Generates a single Product schema (not ProductGroup) for products
 * without variants or with only one variant combination.
 *
 * @param product - Product from database
 * @param baseUrl - Base URL for product pages
 * @returns Product schema object ready for JSON-LD
 */
export function generateSingleProductSchema(
  product: Product,
  baseUrl: string,
): ProductSchema {
  // Get leaf combinations (should be 0 or 1)
  const leafCombinations = getLeafVariantCombinations(product);
  const combination = leafCombinations[0];

  // Use combination data if available, otherwise use product data
  const finalPrice = getOfferPrice(combination?.price ?? product.price, product.saleInfo);
  const finalStock = combination?.stock ?? product.stock ?? 0;
  const finalSku = combination
    ? combination.sku
    : product.slug.toUpperCase().replace(/-/g, '_');
  const finalImage = combination
    ? combination.image
    : product.images[0] || '';

  const cleanDescription = product.description
    ? stripHtml(product.description).substring(0, 500)
    : `Premium lighting product from Axion Lights.`;

  const productUrl = `${baseUrl}/product/${product.slug}`;

  const schema: ProductSchema = {
    '@type': 'Product',
    name: product.name,
    sku: finalSku,
    image: finalImage,
    description: cleanDescription,
    ...(typeof product.category === 'string' && product.category
      ? { category: product.category }
      : (product.category as { name?: string })?.name
        ? { category: (product.category as { name: string }).name }
        : {}),
    brand: {
      '@type': 'Brand',
      name: 'Axion Lights',
    },
    additionalProperty: combination
      ? generateAdditionalProperties(combination.attributes)
      : [],
    offers: {
      '@type': 'Offer',
      price: finalPrice.toFixed(2),
      priceCurrency: 'PKR',
      availability: getAvailability(finalStock),
      url: productUrl,
      seller: {
        '@type': 'Organization',
        name: 'Axion Lights',
      },
    },
  };

  if (product.numReviews && product.numReviews > 0 && product.rating) {
    schema.aggregateRating = {
      '@type': 'AggregateRating',
      ratingValue: product.rating.toFixed(1),
      reviewCount: product.numReviews,
      bestRating: 5,
      worstRating: 1,
    };
  }

  return schema;
}

/**
 * Main function to generate appropriate schema based on product variants.
 * Automatically chooses between ProductGroup (multiple variants) or
 * single Product schema (no variants or one variant).
 *
 * @param product - Product from database
 * @param baseUrl - Base URL for product pages
 * @returns Schema object ready for JSON-LD
 */
export function generateProductSchema(
  product: Product,
  baseUrl: string,
): ProductGroupSchema | ProductSchema {
  const productGroupSchema = generateProductGroupSchema(product, baseUrl);

  // If ProductGroup schema was generated (multiple variants), use it
  if (productGroupSchema) {
    return productGroupSchema;
  }

  // Otherwise, use single Product schema
  return generateSingleProductSchema(product, baseUrl);
}

/**
 * Helper function to check if product should use ProductGroup schema
 */
export function shouldUseProductGroup(product: Product): boolean {
  const leafCombinations = getLeafVariantCombinations(product);
  return leafCombinations.length > 1;
}

/**
 * Helper function to count total variant combinations
 */
export function getVariantCount(product: Product): number {
  const leafCombinations = getLeafVariantCombinations(product);
  return leafCombinations.length;
}
