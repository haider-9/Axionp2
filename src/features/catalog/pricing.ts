type PriceOptions = { options?: readonly PriceOption[] };
type PriceOption = {
  priceModifier?: number;
  subVariants?: readonly PriceOptions[] | string;
  subSubVariants?: readonly PriceOptions[];
};

export interface ProductCardPriceRange {
  min: number;
  max: number;
  hasRange: boolean;
}

export function getProductCardPriceRange(
  price: number,
  variants?: readonly PriceOptions[],
): ProductCardPriceRange {
  let min = Infinity;
  let max = -Infinity;

  function collect({ options = [] }: PriceOptions) {
    for (const option of options) {
      const subVariants = Array.isArray(option.subVariants) ? option.subVariants : [];
      const children = [...subVariants, ...(option.subSubVariants ?? [])];
      if (children.length) {
        children.forEach(collect);
      } else {
        const amount = option.priceModifier || 0;
        if (amount >= 0) {
          min = Math.min(min, amount);
          max = Math.max(max, amount);
        }
      }
    }
  }

  variants?.forEach(collect);
  if (min === Infinity) return { min: price || 0, max: price || 0, hasRange: false };
  return { min, max, hasRange: min !== max };
}

export function getCatalogMinimumPrice(product: { price: number; variants?: readonly PriceOptions[] }) {
  const base = product.price || 0;
  let min = Infinity;

  function visit({ options = [] }: PriceOptions, parentPrice: number) {
    for (const option of options) {
      const price = parentPrice + (option.priceModifier || 0);
      const groups = [
        ...(Array.isArray(option.subVariants) ? option.subVariants : []),
        ...(option.subSubVariants ?? []),
      ];
      if (groups.length) {
        for (const group of groups) visit(group, price);
      } else if (price > 0) {
        min = Math.min(price, min);
      }
    }
  }

  product.variants?.forEach((variant) => visit(variant, base));
  return min === Infinity ? null : min;
}
