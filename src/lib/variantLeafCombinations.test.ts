// Test examples for variantLeafCombinations utility

import { getLeafVariantCombinations, type LeafVariantCombination } from './variantLeafCombinations';

// ============================================================================
// TEST CASE 1: Product WITHOUT Variants
// ============================================================================
const simpleProduct = {
  name: 'Simple LED Bulb',
  slug: 'simple-led-bulb',
  price: 500,
  images: ['bulb.jpg'],
  variants: [],
};

console.log('TEST 1: Product WITHOUT Variants');
console.log('Expected: Single combination with base product');
console.log(JSON.stringify(getLeafVariantCombinations(simpleProduct), null, 2));
console.log('\n---\n');

// Expected Output:
// [{
//   name: "Simple LED Bulb",
//   sku: "SIMPLE_LED_BULB",
//   price: 500,
//   stock: 0,
//   image: "bulb.jpg",
//   attributes: []
// }]

// ============================================================================
// TEST CASE 2: Product WITH Single-Level Variants (No Nesting)
// ============================================================================
const singleLevelProduct = {
  name: 'LED Bulb',
  slug: 'led-bulb',
  price: 500,
  images: ['bulb.jpg'],
  variants: [
    {
      name: 'Wattage',
      type: 'dropdown',
      required: true,
      options: [
        {
          label: '5W',
          value: '5w',
          priceModifier: 0,
          stock: 50,
          sku: 'LED-BULB-5W',
        },
        {
          label: '10W',
          value: '10w',
          priceModifier: 100,
          stock: 30,
          sku: 'LED-BULB-10W',
        },
        {
          label: '15W',
          value: '15w',
          priceModifier: 200,
          stock: 20,
          sku: 'LED-BULB-15W',
        },
      ],
    },
  ],
};

console.log('TEST 2: Product WITH Single-Level Variants');
console.log('Expected: 3 combinations (one per wattage option)');
console.log(JSON.stringify(getLeafVariantCombinations(singleLevelProduct), null, 2));
console.log('\n---\n');

// Expected Output:
// [
//   {
//     name: "LED Bulb - 5W",
//     sku: "LED-BULB-5W",
//     price: 500,
//     stock: 50,
//     image: "bulb.jpg",
//     attributes: [{variantName: "Wattage", optionLabel: "5W", level: 1}]
//   },
//   {
//     name: "LED Bulb - 10W",
//     sku: "LED-BULB-10W",
//     price: 600,
//     stock: 30,
//     image: "bulb.jpg",
//     attributes: [{variantName: "Wattage", optionLabel: "10W", level: 1}]
//   },
//   {
//     name: "LED Bulb - 15W",
//     sku: "LED-BULB-15W",
//     price: 700,
//     stock: 20,
//     image: "bulb.jpg",
//     attributes: [{variantName: "Wattage", optionLabel: "15W", level: 1}]
//   }
// ]

// ============================================================================
// TEST CASE 3: Product WITH Nested Variants (2 Levels)
// ============================================================================
const nestedProduct = {
  name: 'LED Strip Light',
  slug: 'led-strip-light',
  price: 1000,
  images: ['strip.jpg'],
  variants: [
    {
      name: 'Length',
      type: 'dropdown',
      required: true,
      options: [
        {
          label: '1 Meter',
          value: '1m',
          priceModifier: 0,
          stock: 100, // Not used as leaf
          subVariants: [
            {
              name: 'Color',
              type: 'dropdown',
              required: true,
              options: [
                {
                  label: 'White',
                  value: 'white',
                  priceModifier: 0,
                  stock: 50, // ← LEAF stock
                  sku: 'STRIP-1M-WHITE',
                  image: 'strip-1m-white.jpg',
                },
                {
                  label: 'RGB',
                  value: 'rgb',
                  priceModifier: 500,
                  stock: 30, // ← LEAF stock
                  sku: 'STRIP-1M-RGB',
                  image: 'strip-1m-rgb.jpg',
                },
              ],
            },
          ],
        },
        {
          label: '5 Meters',
          value: '5m',
          priceModifier: 2000,
          stock: 80, // Not used as leaf
          subVariants: [
            {
              name: 'Color',
              type: 'dropdown',
              required: true,
              options: [
                {
                  label: 'White',
                  value: 'white',
                  priceModifier: 0,
                  stock: 40, // ← LEAF stock
                  sku: 'STRIP-5M-WHITE',
                },
                {
                  label: 'RGB',
                  value: 'rgb',
                  priceModifier: 500,
                  stock: 20, // ← LEAF stock
                  sku: 'STRIP-5M-RGB',
                },
              ],
            },
          ],
        },
      ],
    },
  ],
};

console.log('TEST 3: Product WITH Nested Variants (2 Levels)');
console.log('Expected: 4 combinations (2 lengths × 2 colors)');
const nestedResults = getLeafVariantCombinations(nestedProduct);
console.log(JSON.stringify(nestedResults, null, 2));
console.log('\nPrice Breakdown:');
nestedResults.forEach((combo) => {
  console.log(`${combo.name}: Rs. ${combo.price} (Stock: ${combo.stock})`);
});
console.log('\n---\n');

// Expected Output:
// [
//   {
//     name: "LED Strip Light - 1 Meter - White",
//     sku: "STRIP-1M-WHITE",
//     price: 1000,  // 1000 + 0 + 0
//     stock: 50,
//     image: "strip-1m-white.jpg",
//     attributes: [
//       {variantName: "Length", optionLabel: "1 Meter", level: 1},
//       {variantName: "Color", optionLabel: "White", level: 2}
//     ]
//   },
//   {
//     name: "LED Strip Light - 1 Meter - RGB",
//     sku: "STRIP-1M-RGB",
//     price: 1500,  // 1000 + 0 + 500
//     stock: 30,
//     image: "strip-1m-rgb.jpg",
//     attributes: [
//       {variantName: "Length", optionLabel: "1 Meter", level: 1},
//       {variantName: "Color", optionLabel: "RGB", level: 2}
//     ]
//   },
//   {
//     name: "LED Strip Light - 5 Meters - White",
//     sku: "STRIP-5M-WHITE",
//     price: 3000,  // 1000 + 2000 + 0
//     stock: 40,
//     image: "strip.jpg",
//     attributes: [
//       {variantName: "Length", optionLabel: "5 Meters", level: 1},
//       {variantName: "Color", optionLabel: "White", level: 2}
//     ]
//   },
//   {
//     name: "LED Strip Light - 5 Meters - RGB",
//     sku: "STRIP-5M-RGB",
//     price: 3500,  // 1000 + 2000 + 500
//     stock: 20,
//     image: "strip.jpg",
//     attributes: [
//       {variantName: "Length", optionLabel: "5 Meters", level: 1},
//       {variantName: "Color", optionLabel: "RGB", level: 2}
//     ]
//   }
// ]

// ============================================================================
// TEST CASE 4: Product WITH Deeply Nested Variants (3 Levels)
// ============================================================================
const deeplyNestedProduct = {
  name: 'Smart LED Strip',
  slug: 'smart-led-strip',
  price: 2000,
  images: ['smart-strip.jpg'],
  variants: [
    {
      name: 'Size',
      type: 'dropdown',
      required: true,
      options: [
        {
          label: 'Small',
          value: 'small',
          priceModifier: 0,
          stock: 100, // Not used as leaf
          subVariants: [
            {
              name: 'Color',
              type: 'color',
              required: true,
              options: [
                {
                  label: 'White',
                  value: 'white',
                  priceModifier: 0,
                  stock: 60, // Not used as leaf
                  image: 'white-strip.jpg',
                  subSubVariants: [
                    {
                      name: 'Control',
                      type: 'dropdown',
                      required: true,
                      options: [
                        {
                          label: 'Manual',
                          value: 'manual',
                          priceModifier: 0,
                          stock: 30, // ← LEAF stock
                          sku: 'SMART-STRIP-SMALL-WHITE-MANUAL',
                        },
                        {
                          label: 'Smart (WiFi)',
                          value: 'smart',
                          priceModifier: 1000,
                          stock: 20, // ← LEAF stock
                          sku: 'SMART-STRIP-SMALL-WHITE-SMART',
                        },
                      ],
                    },
                  ],
                },
                {
                  label: 'RGB',
                  value: 'rgb',
                  priceModifier: 500,
                  stock: 40, // Not used as leaf
                  subSubVariants: [
                    {
                      name: 'Control',
                      type: 'dropdown',
                      required: true,
                      options: [
                        {
                          label: 'Manual',
                          value: 'manual',
                          priceModifier: 0,
                          stock: 25, // ← LEAF stock
                          sku: 'SMART-STRIP-SMALL-RGB-MANUAL',
                        },
                        {
                          label: 'Smart (WiFi)',
                          value: 'smart',
                          priceModifier: 1000,
                          stock: 15, // ← LEAF stock
                          sku: 'SMART-STRIP-SMALL-RGB-SMART',
                        },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
  ],
};

console.log('TEST 4: Product WITH Deeply Nested Variants (3 Levels)');
console.log('Expected: 4 combinations (1 size × 2 colors × 2 controls)');
const deepResults = getLeafVariantCombinations(deeplyNestedProduct);
console.log(JSON.stringify(deepResults, null, 2));
console.log('\nPrice Breakdown:');
deepResults.forEach((combo) => {
  console.log(`${combo.name}: Rs. ${combo.price} (Stock: ${combo.stock})`);
});
console.log('\n---\n');

// Expected Output:
// [
//   {
//     name: "Smart LED Strip - Small - White - Manual",
//     sku: "SMART-STRIP-SMALL-WHITE-MANUAL",
//     price: 2000,  // 2000 + 0 + 0 + 0
//     stock: 30,
//     image: "white-strip.jpg",
//     attributes: [
//       {variantName: "Size", optionLabel: "Small", level: 1},
//       {variantName: "Color", optionLabel: "White", level: 2},
//       {variantName: "Control", optionLabel: "Manual", level: 3}
//     ]
//   },
//   {
//     name: "Smart LED Strip - Small - White - Smart (WiFi)",
//     sku: "SMART-STRIP-SMALL-WHITE-SMART",
//     price: 3000,  // 2000 + 0 + 0 + 1000
//     stock: 20,
//     image: "white-strip.jpg",
//     attributes: [
//       {variantName: "Size", optionLabel: "Small", level: 1},
//       {variantName: "Color", optionLabel: "White", level: 2},
//       {variantName: "Control", optionLabel: "Smart (WiFi)", level: 3}
//     ]
//   },
//   {
//     name: "Smart LED Strip - Small - RGB - Manual",
//     sku: "SMART-STRIP-SMALL-RGB-MANUAL",
//     price: 2500,  // 2000 + 0 + 500 + 0
//     stock: 25,
//     image: "smart-strip.jpg",
//     attributes: [
//       {variantName: "Size", optionLabel: "Small", level: 1},
//       {variantName: "Color", optionLabel: "RGB", level: 2},
//       {variantName: "Control", optionLabel: "Manual", level: 3}
//     ]
//   },
//   {
//     name: "Smart LED Strip - Small - RGB - Smart (WiFi)",
//     sku: "SMART-STRIP-SMALL-RGB-SMART",
//     price: 3500,  // 2000 + 0 + 500 + 1000
//     stock: 15,
//     image: "smart-strip.jpg",
//     attributes: [
//       {variantName: "Size", optionLabel: "Small", level: 1},
//       {variantName: "Color", optionLabel: "RGB", level: 2},
//       {variantName: "Control", optionLabel: "Smart (WiFi)", level: 3}
//     ]
//   }
// ]

// ============================================================================
// Summary
// ============================================================================
console.log('SUMMARY:');
console.log('Test 1 (No Variants): 1 combination');
console.log('Test 2 (Single Level): 3 combinations');
console.log('Test 3 (2 Levels): 4 combinations');
console.log('Test 4 (3 Levels): 4 combinations');
