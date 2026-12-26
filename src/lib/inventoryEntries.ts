interface InventoryOption {
  _id?: unknown;
  label?: string;
  value?: string;
  stock?: number;
  subVariants?: InventoryGroup[];
  subSubVariants?: InventoryGroup[];
}

interface InventoryGroup {
  name: string;
  options?: InventoryOption[];
}

export function getInventoryEntries(product: { stock?: number; variants?: InventoryGroup[] }) {
  const entries: { id: string; path: string; label: string; stock: number }[] = [];

  function collect(groups: InventoryGroup[], path: string, labels: string[]) {
    groups.forEach((group, groupIndex) => {
      (group.options ?? []).forEach((option, optionIndex) => {
        const optionPath = `${path}.${groupIndex}.options.${optionIndex}`;
        const optionLabels = [...labels, `${group.name}: ${option.label || option.value || 'Option'}`];
        const subVariants = Array.isArray(option.subVariants) ? option.subVariants : [];
        const subSubVariants = Array.isArray(option.subSubVariants) ? option.subSubVariants : [];
        if (subVariants.length || subSubVariants.length) {
          collect(subVariants, `${optionPath}.subVariants`, optionLabels);
          collect(subSubVariants, `${optionPath}.subSubVariants`, optionLabels);
        } else {
          entries.push({
            id: option._id ? String(option._id) : optionPath,
            path: `${optionPath}.stock`,
            label: optionLabels.join(' • '),
            stock: Number(option.stock ?? 0),
          });
        }
      });
    });
  }

  collect(product.variants ?? [], 'variants', []);
  return entries.length ? entries : [{ id: 'base-stock', path: 'stock', label: '', stock: product.stock ?? 0 }];
}

// Only the labels and quantities used by getInventoryEntries are needed for lists.
export const inventoryProjection = {
  stock: 1,
  ...Object.fromEntries(['variants', 'variants.options.subVariants', 'variants.options.subVariants.options.subSubVariants']
    .flatMap((group) => ['name', 'options.label', 'options.value', 'options.stock']
      .map((field) => [`${group}.${field}`, 1]))),
};
