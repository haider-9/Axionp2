# Leaf Variant Combinations Utility - Documentation

## Overview

This utility generates **all purchasable SKU combinations** from your hierarchical variant structure. Each combination represents a unique product that can be bought, with its own price, stock, SKU, and attributes.

---

## File Location

**Main Utility:** `src/lib/variantLeafCombinations.ts`  
**Test Examples:** `src/lib/variantLeafCombinations.test.ts`

---

## Core Function

### `getLeafVariantCombinations(product)`

**Purpose:** Recursively traverses the variant tree and generates all leaf nodes (purchasable combinations).

**Input:**
```typescript
{
  name: string;
  slug: string;
  price: number;      // Base price
  images: string[];
  variants?: Variant[];
}
```

**Output:**
```typescript
LeafVariantCombination[] = [
  {
    name: string;        // Full name: "LED Strip - 1m - White"
    sku: string;         // Unique SKU
    price: number;       // Final calculated price
    stock: number;       // Stock for this specific combination
    image: string;       // Image (variant-specific or default)
    attributes: [{       // Path of selected attributes
      variantName: string;
      optionLabel: string;
      level: number;     // 1, 2, or 3
    }]
  }
]
```

---

## How It Works

### 1. **Recursion Strategy**

The function uses depth-first traversal:
```
For each variant option:
  ├─ Is it a leaf? (no sub-variants)
  │   └─ YES → Add to results with calculated price/stock
  │
  └─ Has sub-variants?
      └─ YES → Recurse into sub-variants
          └─ Has sub-sub-variants?
              └─ YES → Recurse into sub-sub-variants
                  └─ Leaf found → Add to results
```

### 2. **Price Accumulation**

Price accumulates as we traverse:
```
Final Price = Base 
            + Level 1 priceModifier 
            + Level 2 priceModifier 
            + Level 3 priceModifier
```

### 3. **Stock Determination**

Stock is taken from the **deepest (leaf) option**:
- If no nesting: Variant option stock
- If 2-level nesting: SubVariant option stock
- If 3-level nesting: SubSubVariant option stock

### 4. **SKU Generation**

Uses provided SKU or generates from path:
```
Format: {SLUG}-{VARIANT}-{OPTION}-{SUBVARIANT}-{SUBOPTION}-...
Example: LED-STRIP-LIGHT-LENGTH-1M-COLOR-WHITE
```

### 5. **Image Selection Priority**

1. Leaf option image (highest priority)
2. Parent option image
3. Product default image (fallback)

---

## Test Cases & Examples

### Test Case 1: No Variants

**Input:**
```javascript
{
  name: "Simple LED Bulb",
  slug: "simple-led-bulb",
  price: 500,
  images: ["bulb.jpg"],
  variants: []
}
```

**Output:**
```javascript
[{
  name: "Simple LED Bulb",
  sku: "SIMPLE_LED_BULB",
  price: 500,
  stock: 0,
  image: "bulb.jpg",
  attributes: []
}]
```

**Combinations:** 1

---

### Test Case 2: Single-Level Variants

**Input:**
```javascript
{
  name: "LED Bulb",
  price: 500,
  variants: [{
    name: "Wattage",
    options: [
      {label: "5W", value: "5w", priceModifier: 0, stock: 50},
      {label: "10W", value: "10w", priceModifier: 100, stock: 30},
      {label: "15W", value: "15w", priceModifier: 200, stock: 20}
    ]
  }]
}
```

**Output:**
```javascript
[
  {
    name: "LED Bulb - 5W",
    sku: "LED-BULB-5W",
    price: 500,   // 500 + 0
    stock: 50,
    attributes: [{variantName: "Wattage", optionLabel: "5W", level: 1}]
  },
  {
    name: "LED Bulb - 10W",
    sku: "LED-BULB-10W",
    price: 600,   // 500 + 100
    stock: 30,
    attributes: [{variantName: "Wattage", optionLabel: "10W", level: 1}]
  },
  {
    name: "LED Bulb - 15W",
    sku: "LED-BULB-15W",
    price: 700,   // 500 + 200
    stock: 20,
    attributes: [{variantName: "Wattage", optionLabel: "15W", level: 1}]
  }
]
```

**Combinations:** 3

---

### Test Case 3: Two-Level Nesting

**Input:**
```javascript
{
  name: "LED Strip Light",
  price: 1000,
  variants: [{
    name: "Length",
    options: [
      {
        label: "1 Meter",
        value: "1m",
        priceModifier: 0,
        stock: 100,  // Not used - not a leaf
        subVariants: [{
          name: "Color",
          options: [
            {label: "White", value: "white", priceModifier: 0, stock: 50},
            {label: "RGB", value: "rgb", priceModifier: 500, stock: 30}
          ]
        }]
      },
      {
        label: "5 Meters",
        value: "5m",
        priceModifier: 2000,
        stock: 80,  // Not used - not a leaf
        subVariants: [{
          name: "Color",
          options: [
            {label: "White", value: "white", priceModifier: 0, stock: 40},
            {label: "RGB", value: "rgb", priceModifier: 500, stock: 20}
          ]
        }]
      }
    ]
  }]
}
```

**Output:**
```javascript
[
  {
    name: "LED Strip Light - 1 Meter - White",
    sku: "STRIP-1M-WHITE",
    price: 1000,   // 1000 + 0 + 0
    stock: 50,     // ← From leaf option
    attributes: [
      {variantName: "Length", optionLabel: "1 Meter", level: 1},
      {variantName: "Color", optionLabel: "White", level: 2}
    ]
  },
  {
    name: "LED Strip Light - 1 Meter - RGB",
    sku: "STRIP-1M-RGB",
    price: 1500,   // 1000 + 0 + 500
    stock: 30,
    attributes: [
      {variantName: "Length", optionLabel: "1 Meter", level: 1},
      {variantName: "Color", optionLabel: "RGB", level: 2}
    ]
  },
  {
    name: "LED Strip Light - 5 Meters - White",
    sku: "STRIP-5M-WHITE",
    price: 3000,   // 1000 + 2000 + 0
    stock: 40,
    attributes: [
      {variantName: "Length", optionLabel: "5 Meters", level: 1},
      {variantName: "Color", optionLabel: "White", level: 2}
    ]
  },
  {
    name: "LED Strip Light - 5 Meters - RGB",
    sku: "STRIP-5M-RGB",
    price: 3500,   // 1000 + 2000 + 500
    stock: 20,
    attributes: [
      {variantName: "Length", optionLabel: "5 Meters", level: 1},
      {variantName: "Color", optionLabel: "RGB", level: 2}
    ]
  }
]
```

**Combinations:** 4 (2 lengths × 2 colors)

---

### Test Case 4: Three-Level Nesting

**Input:**
```javascript
{
  name: "Smart LED Strip",
  price: 2000,
  variants: [{
    name: "Size",
    options: [{
      label: "Small",
      priceModifier: 0,
      subVariants: [{
        name: "Color",
        options: [{
          label: "White",
          priceModifier: 0,
          subSubVariants: [{
            name: "Control",
            options: [
              {label: "Manual", priceModifier: 0, stock: 30},
              {label: "Smart", priceModifier: 1000, stock: 20}
            ]
          }]
        }, {
          label: "RGB",
          priceModifier: 500,
          subSubVariants: [{
            name: "Control",
            options: [
              {label: "Manual", priceModifier: 0, stock: 25},
              {label: "Smart", priceModifier: 1000, stock: 15}
            ]
          }]
        }]
      }]
    }]
  }]
}
```

**Output:**
```javascript
[
  {
    name: "Smart LED Strip - Small - White - Manual",
    price: 2000,   // 2000 + 0 + 0 + 0
    stock: 30,
    attributes: [
      {variantName: "Size", optionLabel: "Small", level: 1},
      {variantName: "Color", optionLabel: "White", level: 2},
      {variantName: "Control", optionLabel: "Manual", level: 3}
    ]
  },
  {
    name: "Smart LED Strip - Small - White - Smart",
    price: 3000,   // 2000 + 0 + 0 + 1000
    stock: 20,
    attributes: [
      {variantName: "Size", optionLabel: "Small", level: 1},
      {variantName: "Color", optionLabel: "White", level: 2},
      {variantName: "Control", optionLabel: "Smart", level: 3}
    ]
  },
  {
    name: "Smart LED Strip - Small - RGB - Manual",
    price: 2500,   // 2000 + 0 + 500 + 0
    stock: 25,
    attributes: [
      {variantName: "Size", optionLabel: "Small", level: 1},
      {variantName: "Color", optionLabel: "RGB", level: 2},
      {variantName: "Control", optionLabel: "Manual", level: 3}
    ]
  },
  {
    name: "Smart LED Strip - Small - RGB - Smart",
    price: 3500,   // 2000 + 0 + 500 + 1000
    stock: 15,
    attributes: [
      {variantName: "Size", optionLabel: "Small", level: 1},
      {variantName: "Color", optionLabel: "RGB", level: 2},
      {variantName: "Control", optionLabel: "Smart", level: 3}
    ]
  }
]
```

**Combinations:** 4 (1 size × 2 colors × 2 controls)

---

## Helper Functions

### 1. `formatAttributePath(attributes)`

Formats attribute array into readable string.

**Input:**
```javascript
[
  {variantName: "Length", optionLabel: "1 Meter", level: 1},
  {variantName: "Color", optionLabel: "RGB", level: 2}
]
```

**Output:**
```
"1 Meter → RGB"
```

---

### 2. `countLeafCombinations(product)`

Returns total number of purchasable combinations.

**Usage:**
```typescript
const count = countLeafCombinations(product);
// Returns: 4
```

---

### 3. `getInStockCombinations(product)`

Returns only combinations with stock > 0.

**Usage:**
```typescript
const available = getInStockCombinations(product);
// Returns only combinations that can be purchased
```

---

### 4. `getPriceRange(product)`

Returns minimum and maximum prices across all combinations.

**Usage:**
```typescript
const range = getPriceRange(product);
// Returns: {min: 1000, max: 3500}
```

---

### 5. `hasStockAvailable(product)`

Checks if any combination has stock.

**Usage:**
```typescript
const available = hasStockAvailable(product);
// Returns: true/false
```

---

## Usage in Schema Generation

This utility is the foundation for generating proper ProductGroup schema:

```typescript
import { getLeafVariantCombinations } from '@/lib/variantLeafCombinations';

const product = await getProduct(slug);
const leafCombinations = getLeafVariantCombinations(product);

const schema = {
  "@type": "ProductGroup",
  "name": product.name,
  "hasVariant": leafCombinations.map(combo => ({
    "@type": "Product",
    "name": combo.name,
    "sku": combo.sku,
    "image": combo.image,
    "offers": {
      "@type": "Offer",
      "price": combo.price.toFixed(2),
      "priceCurrency": "PKR",
      "availability": combo.stock > 0 
        ? "https://schema.org/InStock" 
        : "https://schema.org/OutOfStock"
    }
  }))
};
```

---

## Edge Cases Handled

### 1. **No Variants**
Returns single combination with base product info.

### 2. **Empty Options Array**
Skips that variant level.

### 3. **Missing SKU**
Auto-generates from slug + variant path.

### 4. **Missing Image**
Falls back to parent image or product default.

### 5. **Zero Stock**
Still includes combination (availability: OutOfStock).

### 6. **Negative Price Modifiers**
Handled correctly (discounts).

---

## Performance Considerations

### Complexity
- **Time:** O(n) where n = total number of leaf nodes
- **Space:** O(n) for storing results

### Example Counts
- 1 variant, 3 options: **3 combinations**
- 1 variant, 3 options, each with 2 sub-options: **6 combinations**
- 1 variant, 2 options, each with 2 sub-options, each with 2 sub-sub-options: **8 combinations**

### Maximum Combinations
For worst case (everything nested 3 levels):
```
Variants × Options × SubOptions × SubSubOptions
Example: 1 × 5 × 5 × 5 = 125 combinations
```

**Recommendation:** Keep combinations under 50-100 for optimal performance.

---

## Testing

Run the test file to see all examples:

```bash
# If using ts-node
npx ts-node src/lib/variantLeafCombinations.test.ts

# Or compile and run
npx tsc src/lib/variantLeafCombinations.test.ts
node src/lib/variantLeafCombinations.test.js
```

---

## Next Steps

Once this utility is tested and working:

1. ✅ Generate leaf combinations
2. ⏳ Create ProductGroup schema generator
3. ⏳ Integrate into product detail page
4. ⏳ Test with Google Rich Results
5. ⏳ Deploy and monitor

---

## Summary

**What it does:**
- ✅ Recursively traverses 3-level variant hierarchy
- ✅ Generates all purchasable combinations
- ✅ Calculates final price for each
- ✅ Identifies stock for each
- ✅ Generates or uses SKUs
- ✅ Selects appropriate images
- ✅ Tracks attribute path

**What it's used for:**
- ✅ Generating Schema.org ProductGroup JSON-LD
- ✅ Understanding total SKU count
- ✅ Identifying in-stock combinations
- ✅ Calculating price ranges
- ✅ Inventory management reporting

**Output:** Array of purchasable SKUs ready for Schema.org generation!
