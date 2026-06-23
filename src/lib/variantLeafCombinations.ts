// Utility to generate all leaf variant combinations for Schema.org JSON-LD
// This traverses the hierarchical variant tree and produces purchasable SKUs

interface VariantOption {
  label: string;
  value: string;
  priceModifier: number;
  stock: number;
  image?: string;
  sku?: string;
  subVariants?: SubVariant[];
}

interface SubVariant {
  name: string;
  type: string;
  required: boolean;
  options: SubVariantOption[];
}

interface SubVariantOption {
  label: string;
  value: string;
  priceModifier: number;
  stock: number;
  image?: string;
  sku?: string;
  subSubVariants?: SubSubVariant[];
}

interface SubSubVariant {
  name: string;
  type: string;
  required: boolean;
  options: SubSubVariantOption[];
}

interface SubSubVariantOption {
  label: string;
  value: string;
  priceModifier: number;
  stock: number;
  image?: string;
  sku?: string;
}

interface Variant {
  name: string;
  type: string;
  required: boolean;
  options: VariantOption[];
}

interface Product {
  name: string;
  slug: string;
  price: number; // Base price
  images: string[];
  variants?: Variant[];
}

export interface LeafVariantCombination {
  name: string; // Full product name with variant labels
  sku: string; // Generated or provided SKU
  price: number; // Final calculated price
  stock: number; // Stock for this specific combination
  image: string; // Image (variant-specific or product default)
  attributes: Array<{
    // Path of selected attributes
    variantName: string;
    optionLabel: string;
    level: number; // 1 = Variant, 2 = SubVariant, 3 = SubSubVariant
  }>;
}

/**
 * Generates all leaf variant combinations from a product's hierarchical variant structure.
 * Each leaf represents a unique purchasable SKU with its own price, stock, and attributes.
 *
 * @param product - Product with hierarchical variants
 * @returns Array of leaf combinations, each representing a purchasable SKU
 */
export function getLeafVariantCombinations(product: Product): LeafVariantCombination[] {
  // If no variants, return single combination for the base product
  if (!product.variants || product.variants.length === 0) {
    return [
      {
        name: product.name,
        sku: product.slug.toUpperCase().replace(/-/g, '_'),
        price: product.price,
        stock: 0, // No stock tracking without variants
        image: product.images[0] || '',
        attributes: [],
      },
    ];
  }

  const leafCombinations: LeafVariantCombination[] = [];

  /**
   * Recursive function to traverse variant tree and collect leaf nodes
   */
  function traverse(
    variantIndex: number,
    currentOption: VariantOption | SubVariantOption | SubSubVariantOption,
    accumulatedPrice: number,
    accumulatedAttributes: Array<{ variantName: string; optionLabel: string; level: number }>,
    currentImage: string | undefined,
    skuParts: string[],
  ) {
    // Check if current option has sub-variants
    const hasSubVariants =
      'subVariants' in currentOption &&
      Array.isArray(currentOption.subVariants) &&
      currentOption.subVariants.length > 0;

    // Check if current option has sub-sub-variants
    const hasSubSubVariants =
      'subSubVariants' in currentOption &&
      Array.isArray(currentOption.subSubVariants) &&
      currentOption.subSubVariants.length > 0;

    // If this is a leaf node (no further nesting)
    if (!hasSubVariants && !hasSubSubVariants) {
      // This is a purchasable leaf combination
      const finalPrice = accumulatedPrice + currentOption.priceModifier;
      const finalStock = currentOption.stock;
      const finalImage = currentImage || currentOption.image || product.images[0] || '';
      const finalSku =
        currentOption.sku ||
        skuParts.join('-').toUpperCase().replace(/[^A-Z0-9-]/g, '-');

      // Generate full product name with all selected attributes
      const attributeLabels = accumulatedAttributes.map((attr) => attr.optionLabel);
      const fullName = `${product.name} - ${attributeLabels.join(' - ')}`;

      leafCombinations.push({
        name: fullName,
        sku: finalSku,
        price: finalPrice,
        stock: finalStock,
        image: finalImage,
        attributes: accumulatedAttributes,
      });

      return;
    }

    // If has sub-variants, traverse them (Level 2)
    if (hasSubVariants && 'subVariants' in currentOption && currentOption.subVariants) {
      currentOption.subVariants.forEach((subVariant) => {
        subVariant.options.forEach((subOption) => {
          traverse(
            variantIndex,
            subOption,
            accumulatedPrice + currentOption.priceModifier,
            [
              ...accumulatedAttributes,
              {
                variantName: subVariant.name,
                optionLabel: subOption.label,
                level: 2,
              },
            ],
            currentOption.image || currentImage,
            [...skuParts, subVariant.name, subOption.value],
          );
        });
      });
    }

    // If has sub-sub-variants, traverse them (Level 3)
    if (hasSubSubVariants && 'subSubVariants' in currentOption && currentOption.subSubVariants) {
      currentOption.subSubVariants.forEach((subSubVariant) => {
        subSubVariant.options.forEach((subSubOption) => {
          traverse(
            variantIndex,
            subSubOption,
            accumulatedPrice + currentOption.priceModifier,
            [
              ...accumulatedAttributes,
              {
                variantName: subSubVariant.name,
                optionLabel: subSubOption.label,
                level: 3,
              },
            ],
            currentOption.image || currentImage,
            [...skuParts, subSubVariant.name, subSubOption.value],
          );
        });
      });
    }
  }

  // Start traversal from each variant's options (Level 1)
  product.variants.forEach((variant, variantIndex) => {
    variant.options.forEach((option) => {
      traverse(
        variantIndex,
        option,
        product.price, // Start with base price
        [
          {
            variantName: variant.name,
            optionLabel: option.label,
            level: 1,
          },
        ],
        option.image,
        [product.slug, variant.name, option.value],
      );
    });
  });

  return leafCombinations;
}

/**
 * Helper function to format attributes for display
 */
export function formatAttributePath(
  attributes: Array<{ variantName: string; optionLabel: string; level: number }>,
): string {
  return attributes.map((attr) => attr.optionLabel).join(' → ');
}

/**
 * Helper function to count total leaf combinations
 */
export function countLeafCombinations(product: Product): number {
  return getLeafVariantCombinations(product).length;
}

/**
 * Helper function to get only in-stock combinations
 */
export function getInStockCombinations(product: Product): LeafVariantCombination[] {
  return getLeafVariantCombinations(product).filter((combo) => combo.stock > 0);
}

/**
 * Helper function to get price range from all leaf combinations
 */
export function getLeafPriceRange(product: Product): { min: number; max: number } {
  const combinations = getLeafVariantCombinations(product);

  if (combinations.length === 0) {
    return { min: product.price, max: product.price };
  }

  const prices = combinations.map((combo) => combo.price);
  return {
    min: Math.min(...prices),
    max: Math.max(...prices),
  };
}

/**
 * Helper function to check if product has stock available
 */
export function hasStockAvailable(product: Product): boolean {
  return getInStockCombinations(product).length > 0;
}
