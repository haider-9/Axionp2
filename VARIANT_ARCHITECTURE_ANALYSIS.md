# Variant Architecture Analysis - Complete Documentation

Based on analysis of `src/models/Products.ts` and `src/lib/productVariants.ts`

---

## 1. Product Schema/Model

**File:** `src/models/Products.ts`

### Base Product Fields:
```typescript
{
  name: String (required)
  slug: String (required, unique)
  price: Number (required) // BASE PRICE - starting point
  description: String (HTML supported)
  images: [String]
  video: String
  category: ObjectId (ref: Category)
  subcategories: [String]
  featured: Boolean
  rating: Number
  numReviews: Number
  
  // Legacy fields (backward compatibility)
  colors: [String]
  sizes: [String]
  
  // NO base-level stock field
  // Stock is managed at variant option level
}
```

**Key Points:**
- ✅ Product has NO base-level stock
- ✅ `price` is the BASE price, not final price
- ✅ Final price = base + variant modifiers + subvariant modifiers
- ✅ Each variant option has its own stock

---

## 2. Variant Schema/Model

**Structure:**
```typescript
variants: [{
  _id: ObjectId (auto-generated)
  name: String (required)        // e.g., "Length", "Wattage", "Color"
  type: Enum['color', 'size', 'text', 'dropdown']
  required: Boolean
  options: [VariantOption]       // Array of options
}]
```

**Example:**
```javascript
{
  name: "Length",
  type: "dropdown",
  required: true,
  options: [...]  // See Option Schema below
}
```

---

## 3. Option Schema/Model (VariantOption)

**Each variant option has:**
```typescript
{
  _id: ObjectId (auto-generated)
  label: String (required)           // Display name: "1 Meter"
  value: String (required)           // Value: "1m"
  priceModifier: Number (default: 0) // +Rs. 500, -Rs. 200, etc.
  stock: Number (required)           // ✅ INDIVIDUAL STOCK per option
  image: String (optional)           // ✅ Option-specific image
  sku: String (optional)             // ✅ Unique SKU per option
  
  subVariants: [SubVariant]          // ✅ Nested variants (2nd level)
  customProperties: Mixed            // Flexible additional data
  specifications: [{name, value}]    // Option-specific specs
}
```

**Key Points:**
- ✅ Each option has its OWN stock
- ✅ Each option has its OWN priceModifier
- ✅ Each option CAN have its own image
- ✅ Each option CAN have its own SKU
- ✅ Options can contain nested subVariants

---

## 4. SubVariant Schema/Model (2nd Level Nesting)

**Structure:**
```typescript
subVariants: [{
  _id: ObjectId
  name: String (required)            // e.g., "Color"
  type: Enum['color', 'size', 'text', 'dropdown']
  required: Boolean
  options: [{
    _id: ObjectId
    label: String                    // "White"
    value: String                    // "white"
    priceModifier: Number            // ✅ Additional price modifier
    stock: Number                    // ✅ Stock for THIS combination
    image: String
    sku: String                      // ✅ SKU for THIS combination
    
    subSubVariants: [SubSubVariant]  // ✅ 3rd level nesting!
    customProperties: Mixed
    specifications: [{name, value}]
  }]
}]
```

**Key Points:**
- ✅ SubVariant options also have individual stock
- ✅ SubVariant options also have price modifiers
- ✅ Price accumulates: base + variant + subvariant
- ✅ Can nest further with subSubVariants (3 levels total)

---

## 5. How Price is Calculated

**Formula:**
```
Final Price = Base Price 
            + Variant Option PriceModifier 
            + SubVariant Option PriceModifier 
            + SubSubVariant Option PriceModifier
            + Addons (option.price × quantity)
```

**Example Calculation:**
```typescript
Product: LED Strip Light
Base Price: Rs. 1000

Selected Variant: "Length" → "5 meters" (+Rs. 2000)
Selected SubVariant: "Color" → "RGB" (+Rs. 500)
Selected SubSubVariant: "Control" → "Smart" (+Rs. 1000)

Final Price = 1000 + 2000 + 500 + 1000 = Rs. 4500
```

**Code Reference:** `src/lib/productVariants.ts` → `calculateFinalPrice()`

```typescript
export function calculateFinalPrice(config: ProductConfiguration): number {
  let finalPrice = config.basePrice;

  // Add variant price modifiers
  config.selectedVariants.forEach((selectedVariant) => {
    finalPrice += option.priceModifier;
    
    // Add sub-variant price modifiers
    selectedVariant.subVariants.forEach((selectedSubVariant) => {
      finalPrice += subOption.priceModifier;
      
      // Add sub-sub-variant price modifiers
      selectedSubVariant.subSubVariants.forEach((selectedSubSubVariant) => {
        finalPrice += subSubOption.priceModifier;
      });
    });
  });

  // Add addon prices
  config.selectedAddons.forEach((selectedAddon) => {
    finalPrice += option.price * selectedAddon.quantity;
  });

  return Math.max(0, finalPrice);
}
```

---

## 6. How Stock is Calculated

**Rule:** Stock is determined by the **DEEPEST selected variant level**

**Logic:**
```
IF no sub-variants selected:
  stock = variant option stock

ELSE IF sub-variants selected but no sub-sub-variants:
  stock = min(all selected sub-variant option stocks)

ELSE IF sub-sub-variants selected:
  stock = min(all selected sub-sub-variant option stocks)
```

**Example:**
```javascript
Length: "1m" (stock: 100)
  └─ Color: "White" (stock: 50)  ← This is the limiting stock
  └─ Color: "RGB" (stock: 30)

If user selects "1m + White" → Available stock = 50
If user selects "1m + RGB" → Available stock = 30
```

**Code Reference:** `src/lib/productVariants.ts` → `calculateAvailableStock()`

---

## 7. How SKU is Generated

**Generation Strategy:**
```typescript
// Format: {product-slug}-{variant}-{option}-{subvariant}-{suboption}-...
SKU = `${slug}-${variantName}-${optionValue}-${subVariantName}-${subOptionValue}`
  .toUpperCase()
  .replace(/[^A-Z0-9-]/g, '-')
```

**Examples:**
```
Product: led-strip-light
Variant: Length → 1m
SKU: LED-STRIP-LIGHT-LENGTH-1M

Product: led-strip-light
Variant: Length → 1m, Color → White
SKU: LED-STRIP-LIGHT-LENGTH-1M-COLOR-WHITE

Product: led-strip-light
Variant: Length → 5m, Color → RGB, Control → Smart
SKU: LED-STRIP-LIGHT-LENGTH-5M-COLOR-RGB-CONTROL-SMART
```

**Code Reference:** `src/app/api/products/route.ts` → POST handler

---

## 8. Variant Option Properties

### Does each variant option have:

| Property | Answer | Details |
|----------|--------|---------|
| **Own Image** | ✅ YES | `option.image?: string` |
| **Own Price** | ✅ YES | `option.priceModifier: number` |
| **Own Stock** | ✅ YES | `option.stock: number` (required) |
| **Own SKU** | ✅ YES | `option.sku?: string` |
| **Own URL** | ❌ NO | All variants share same product URL |

**Clarification:**
- Each variant option doesn't have a separate URL
- URL structure: `/product/{product-slug}` (same for all variants)
- Variants are selected on the same product page
- No separate pages like `/product/{slug}/variant/{variant-id}`

---

## 9. Can Variants Contain Nested Variants?

### ✅ YES - Up to 3 Levels Deep

**Hierarchy:**
```
Product
└─ Variant (Level 1)
   └─ Variant Option
      ├─ priceModifier, stock, sku, image
      └─ SubVariant (Level 2)
         └─ SubVariant Option
            ├─ priceModifier, stock, sku, image
            └─ SubSubVariant (Level 3)
               └─ SubSubVariant Option
                  └─ priceModifier, stock, sku, image
```

**Real Example:**
```javascript
{
  name: "LED Strip Light",
  variants: [{
    name: "Length",                    // Level 1
    options: [{
      label: "5 meters",
      priceModifier: 2000,
      stock: 100,
      subVariants: [{                  // Level 2
        name: "Color",
        options: [{
          label: "RGB",
          priceModifier: 500,
          stock: 50,
          subSubVariants: [{           // Level 3
            name: "Control",
            options: [{
              label: "Smart",
              priceModifier: 1000,
              stock: 30
            }]
          }]
        }]
      }]
    }]
  }]
}
```

---

## 10. Multiple Variant Dimensions Simultaneously

### ✅ YES - Combinatorial Structure

**Can have multiple dimensions:** Size + Color + Wattage + Material

**Structure:**
```javascript
{
  variants: [
    {
      name: "Size",
      options: [{label: "Small"}, {label: "Large"}]
    },
    {
      name: "Color", 
      options: [{label: "White"}, {label: "Black"}]
    },
    {
      name: "Wattage",
      options: [{label: "10W"}, {label: "15W"}]
    }
  ]
}
```

**However:** Dimensions are handled through **nesting**, not parallel arrays.

---

## 11. Are Variants Combinatorial or Independent?

### ⚠️ HYBRID - Nested Combinatorial

**Answer:** **NESTED, not fully combinatorial**

**How it works:**
- Variants are **NOT** parallel dimensions that auto-combine
- Instead, they are **NESTED** hierarchically
- Each option can have sub-options

**Example:**

**WRONG (What you DON'T have):**
```
Size: [Small, Large]
Color: [White, Black]
Wattage: [10W, 15W]
→ Auto-generates all combinations: 2×2×2 = 8 products
```

**CORRECT (What you HAVE):**
```
Size: Small
  └─ Color: White
      └─ Wattage: 10W (stock: 10, price: +0)
      └─ Wattage: 15W (stock: 5, price: +200)
  └─ Color: Black
      └─ Wattage: 10W (stock: 8, price: +100)

Size: Large
  └─ Color: White
      └─ Wattage: 10W (stock: 20, price: +500)
```

**Key Difference:**
- ✅ You manually define which combinations exist
- ✅ Each combination has its own stock/price
- ❌ NOT auto-combinatorial
- ✅ More flexible but requires manual setup

---

## 12. Maximum Variant Depth

### ✅ 3 Levels Deep

```
Level 1: Variant
Level 2: SubVariant
Level 3: SubSubVariant
```

**Example:**
```
1. Length (Variant)
   └─ 5 meters (Option)
      └─ 2. Color (SubVariant)
         └─ RGB (SubOption)
            └─ 3. Control (SubSubVariant)
               └─ Smart (SubSubOption)
```

**Code confirms this:**
- `variants` array
- Each option has `subVariants` array
- Each sub-option has `subSubVariants` array
- No 4th level (`subSubSubVariants` doesn't exist)

---

## 13. How Selected Variants Are Stored on Frontend

**Type:** `SelectedVariant[]`

**Structure:**
```typescript
{
  variantName: string,              // "Length"
  optionValue: string,              // "5m"
  optionLabel?: string,             // "5 Meters"
  subVariants?: [{
    subVariantName: string,         // "Color"
    optionValue: string,            // "rgb"
    optionLabel?: string,           // "RGB"
    subSubVariants?: [{
      subSubVariantName: string,    // "Control"
      optionValue: string,          // "smart"
      optionLabel?: string          // "Smart"
    }]
  }]
}
```

**Example:**
```javascript
selectedVariants = [
  {
    variantName: "Length",
    optionValue: "5m",
    optionLabel: "5 Meters",
    subVariants: [{
      subVariantName: "Color",
      optionValue: "rgb",
      optionLabel: "RGB",
      subSubVariants: [{
        subSubVariantName: "Control",
        optionValue: "smart",
        optionLabel: "Smart"
      }]
    }]
  }
]
```

---

## 14. API Response Structure

### Example Responses:

#### A) Product WITHOUT Variants:
```json
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "name": "Simple LED Bulb",
    "slug": "simple-led-bulb",
    "price": 500,
    "description": "Basic LED bulb",
    "images": ["image1.jpg"],
    "category": {
      "name": "Indoor Lighting",
      "slug": "indoor-lighting"
    },
    "rating": 4.5,
    "numReviews": 10,
    "variants": [],              // ← Empty array
    "addons": [],
    "stock": 0,                  // ← NO base stock
    "featured": false
  }
}
```

**Note:** Product without variants shows `stock: 0` because stock is ONLY tracked at variant level.

---

#### B) Product WITH Single Variant Dimension:
```json
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439012",
    "name": "LED Bulb",
    "slug": "led-bulb",
    "price": 500,
    "images": ["bulb.jpg"],
    "variants": [{
      "_id": "var001",
      "name": "Wattage",
      "type": "dropdown",
      "required": true,
      "options": [
        {
          "_id": "opt001",
          "label": "5W",
          "value": "5w",
          "priceModifier": 0,
          "stock": 50,               // ← Stock for this option
          "image": "5w-bulb.jpg",    // ← Optional image
          "sku": "LED-BULB-5W",      // ← Unique SKU
          "subVariants": [],         // ← No sub-variants
          "specifications": []
        },
        {
          "_id": "opt002",
          "label": "10W",
          "value": "10w",
          "priceModifier": 100,      // ← +Rs. 100
          "stock": 30,
          "sku": "LED-BULB-10W",
          "subVariants": [],
          "specifications": []
        }
      ]
    }],
    "stock": 0                       // ← Base stock always 0
  }
}
```

---

#### C) Product WITH Multiple Dimensions (Nested):
```json
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439013",
    "name": "LED Strip Light",
    "slug": "led-strip-light",
    "price": 1000,
    "images": ["strip.jpg"],
    "variants": [{
      "_id": "var001",
      "name": "Length",
      "type": "dropdown",
      "required": true,
      "options": [
        {
          "_id": "opt001",
          "label": "1 Meter",
          "value": "1m",
          "priceModifier": 0,
          "stock": 100,
          "sku": "STRIP-1M",
          "subVariants": [{                    // ← Nested dimension
            "_id": "subvar001",
            "name": "Color",
            "type": "dropdown",
            "required": true,
            "options": [
              {
                "_id": "subopt001",
                "label": "White",
                "value": "white",
                "priceModifier": 0,
                "stock": 50,                   // ← Stock for 1m + White
                "sku": "STRIP-1M-WHITE",
                "specifications": []
              },
              {
                "_id": "subopt002",
                "label": "RGB",
                "value": "rgb",
                "priceModifier": 500,          // ← +Rs. 500
                "stock": 30,                   // ← Stock for 1m + RGB
                "sku": "STRIP-1M-RGB",
                "specifications": []
              }
            ]
          }],
          "specifications": []
        },
        {
          "_id": "opt002",
          "label": "5 Meters",
          "value": "5m",
          "priceModifier": 2000,               // ← +Rs. 2000
          "stock": 80,
          "sku": "STRIP-5M",
          "subVariants": [{
            "_id": "subvar002",
            "name": "Color",
            "type": "dropdown",
            "required": true,
            "options": [
              {
                "_id": "subopt003",
                "label": "White",
                "value": "white",
                "priceModifier": 0,
                "stock": 40,                   // ← Stock for 5m + White
                "sku": "STRIP-5M-WHITE",
                "specifications": []
              },
              {
                "_id": "subopt004",
                "label": "RGB",
                "value": "rgb",
                "priceModifier": 500,
                "stock": 20,                   // ← Stock for 5m + RGB
                "sku": "STRIP-5M-RGB",
                "specifications": []
              }
            ]
          }],
          "specifications": []
        }
      ]
    }],
    "stock": 0
  }
}
```

**Price Calculation Examples:**
- 1m + White: Rs. 1000 + 0 + 0 = Rs. 1000
- 1m + RGB: Rs. 1000 + 0 + 500 = Rs. 1500
- 5m + White: Rs. 1000 + 2000 + 0 = Rs. 3000
- 5m + RGB: Rs. 1000 + 2000 + 500 = Rs. 3500

---

#### D) Product WITH Deeply Nested SubVariants (3 Levels):
```json
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439014",
    "name": "Smart LED Strip",
    "slug": "smart-led-strip",
    "price": 2000,
    "images": ["smart-strip.jpg"],
    "variants": [{
      "_id": "var001",
      "name": "Size",                          // Level 1
      "type": "dropdown",
      "required": true,
      "options": [{
        "_id": "opt001",
        "label": "Small",
        "value": "small",
        "priceModifier": 0,
        "stock": 100,
        "sku": "SMART-STRIP-SMALL",
        "subVariants": [{                      // Level 2
          "_id": "subvar001",
          "name": "Color",
          "type": "color",
          "required": true,
          "options": [{
            "_id": "subopt001",
            "label": "White",
            "value": "#ffffff",
            "priceModifier": 0,
            "stock": 60,
            "image": "white-strip.jpg",
            "sku": "SMART-STRIP-SMALL-WHITE",
            "subSubVariants": [{               // Level 3
              "_id": "subsubvar001",
              "name": "Control",
              "type": "dropdown",
              "required": true,
              "options": [
                {
                  "_id": "subsubopt001",
                  "label": "Manual",
                  "value": "manual",
                  "priceModifier": 0,
                  "stock": 30,                 // ← Final stock
                  "sku": "SMART-STRIP-SMALL-WHITE-MANUAL",
                  "specifications": []
                },
                {
                  "_id": "subsubopt002",
                  "label": "Smart (WiFi)",
                  "value": "smart",
                  "priceModifier": 1000,       // ← +Rs. 1000
                  "stock": 20,                 // ← Final stock
                  "sku": "SMART-STRIP-SMALL-WHITE-SMART",
                  "specifications": [
                    {"name": "Connectivity", "value": "WiFi 2.4GHz"}
                  ]
                }
              ]
            }],
            "specifications": []
          }]
        }],
        "specifications": []
      }]
    }],
    "stock": 0
  }
}
```

**Price Calculation:**
- Small + White + Manual: Rs. 2000 + 0 + 0 + 0 = Rs. 2000
- Small + White + Smart: Rs. 2000 + 0 + 0 + 1000 = Rs. 3000

---

## 15. Which Entity Represents a Purchasable Item?

### Answer: **Variant Option at the DEEPEST selected level**

**Explanation:**

1. **If NO variants:** Product itself is purchasable (but has no stock tracking)

2. **If variants WITHOUT sub-variants:**
   - Purchasable item = Variant Option
   - Example: "LED Bulb - 10W"

3. **If variants WITH sub-variants:**
   - Purchasable item = SubVariant Option
   - Example: "LED Strip - 1m - RGB"

4. **If variants WITH sub-sub-variants:**
   - Purchasable item = SubSubVariant Option
   - Example: "Smart Strip - Small - White - WiFi"

**Rule:** The purchasable item is the **deepest selected option in the variant tree** that has:
- ✅ Its own `stock` value
- ✅ Its own `priceModifier`
- ✅ Its own `sku`

---

## 16. Which Object Has Its Own Price and Inventory?

### Answer: **Every Option at Every Level**

**Price:**
- Base Product has `price`
- Every Variant Option has `priceModifier`
- Every SubVariant Option has `priceModifier`
- Every SubSubVariant Option has `priceModifier`
- **Final Price = Base + all modifiers in selected path**

**Inventory (Stock):**
- Base Product has NO stock field
- Every Variant Option has `stock`
- Every SubVariant Option has `stock`
- Every SubSubVariant Option has `stock`
- **Available Stock = stock at deepest selected level**

**SKU:**
- Every option at every level CAN have its own `sku`
- SKU is auto-generated based on full selection path

---

## 17. Which Object Should Correspond to Schema.org Product?

### ⚠️ CRITICAL QUESTION for Schema Implementation

**Current Problem:** Your system is **hierarchical/nested**, but Schema.org Product schema assumes **flat product variations**.

### Schema.org Expectations:

#### Option 1: Single Product Schema (Current Implementation)
```json
{
  "@type": "Product",
  "name": "LED Strip Light",
  "offers": {
    "@type": "Offer",
    "price": "1000.00"    // ← Minimum price from all variants
  }
}
```
**Pros:** Simple, one schema per product page
**Cons:** Doesn't represent individual purchasable SKUs

---

#### Option 2: ProductGroup + Individual Products (Recommended)
```json
{
  "@type": "ProductGroup",
  "name": "LED Strip Light",
  "hasVariant": [
    {
      "@type": "Product",
      "name": "LED Strip Light - 1m White",
      "sku": "STRIP-1M-WHITE",
      "offers": {
        "price": "1000.00",
        "availability": "InStock"
      }
    },
    {
      "@type": "Product",
      "name": "LED Strip Light - 1m RGB",
      "sku": "STRIP-1M-RGB",
      "offers": {
        "price": "1500.00",
        "availability": "InStock"
      }
    },
    {
      "@type": "Product",
      "name": "LED Strip Light - 5m White",
      "sku": "STRIP-5M-WHITE",
      "offers": {
        "price": "3000.00",
        "availability": "InStock"
      }
    }
  ]
}
```
**Pros:** Each purchasable combination is a separate Product
**Cons:** Complex to generate, large JSON

---

### Recommendation:

**For your nested variant structure:**

1. **Main product page:** Use `ProductGroup` schema
2. **Each leaf combination:** Represents a `Product` in `hasVariant` array
3. **Leaf combination = deepest option selected**

**Example mapping:**
```
LED Strip Light (ProductGroup)
├─ 1m + White (Product with SKU, price, stock)
├─ 1m + RGB (Product with SKU, price, stock)
├─ 5m + White (Product with SKU, price, stock)
└─ 5m + RGB (Product with SKU, price, stock)
```

---

## Summary Table

| Question | Answer |
|----------|--------|
| **Variant depth** | 3 levels (Variant → SubVariant → SubSubVariant) |
| **Structure** | Nested hierarchical, NOT combinatorial |
| **Price calculation** | Base + sum of all selected priceModifiers |
| **Stock location** | Every option at every level |
| **SKU location** | Every option (auto-generated from path) |
| **Image per variant** | ✅ YES (optional) |
| **Separate URLs** | ❌ NO (all share product URL) |
| **Purchasable item** | Deepest selected option |
| **Schema.org mapping** | ProductGroup with individual Products |

---

## Code References

- **Model:** `src/models/Products.ts`
- **Price calculation:** `src/lib/productVariants.ts` → `calculateFinalPrice()`
- **Stock calculation:** `src/lib/productVariants.ts` → `calculateAvailableStock()`
- **SKU generation:** `src/app/api/products/route.ts` → POST handler
- **Frontend storage:** `src/lib/productVariants.ts` → `SelectedVariant` interface

---

**This is your complete variant architecture!**
