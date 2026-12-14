import type { OrderItem } from '@/types';

type Variant = NonNullable<OrderItem['variants']>[number];

export interface OrderVariantOption {
  name: string;
  value: string;
  details?: Variant['optionDetails'];
  children?: OrderVariantOption[];
}

export function getOrderVariantOptions(variants: OrderItem['variants']): OrderVariantOption[] {
  return (variants ?? []).map((variant) => ({
    name: variant.variantName,
    value: variant.optionLabel || variant.optionValue,
    details: variant.optionDetails,
    children: variant.subVariants?.map((sub) => ({
      name: sub.subVariantName,
      value: sub.optionLabel || sub.optionValue,
      details: sub.optionDetails,
      children: sub.subSubVariants?.map((leaf) => ({
        name: leaf.subSubVariantName,
        value: leaf.optionLabel || leaf.optionValue,
        details: leaf.optionDetails,
      })),
    })),
  }));
}

export function formatInvoiceOptions(options: OrderVariantOption[], prefix = '', nested = false): string[] {
  return options.flatMap(({ name, value, children }, index) => {
    const last = index === options.length - 1;
    const branch = nested ? (last ? '`-- ' : '|-- ') : '';
    const childPrefix = prefix + (nested ? (last ? '    ' : '|   ') : '   ');
    return [
      `${prefix}${branch}${name}: ${value}`,
      ...formatInvoiceOptions(children ?? [], childPrefix, true),
    ];
  });
}
