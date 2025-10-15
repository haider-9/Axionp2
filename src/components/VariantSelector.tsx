'use client';

import React, { useEffect } from 'react';
import {
  Variant,
  VariantOption,
  SubVariant,
  SubVariantOption,
  SubSubVariant,
  SubSubVariantOption,
  SelectedVariant,
} from '@/lib/productVariants';
import { cn } from '@/lib/utils';

interface VariantSelectorProps {
  variants: Variant[];
  selectedVariants: SelectedVariant[];
  onVariantChange: (selectedVariants: SelectedVariant[]) => void;
}

interface SubVariantSelection {
  subVariantName: string;
  optionValue: string;
  subSubVariants?: SubSubVariantSelection[];
}

interface SubSubVariantSelection {
  subSubVariantName: string;
  optionValue: string;
}

const VariantSelector: React.FC<VariantSelectorProps> = ({
  variants,
  selectedVariants,
  onVariantChange,
}) => {
  // Auto-select single option chains
  useEffect(() => {
    if (!variants || variants.length === 0) return;

    const autoSelectedVariants: SelectedVariant[] = [...selectedVariants];
    let hasChanges = false;

    variants.forEach((variant) => {
      // Auto-select main variant if it has only one option
      if (variant.options.length === 1) {
        const option = variant.options[0];
        const existingSelection = autoSelectedVariants.find(
          (sv) => sv.variantName === variant.name,
        );

        if (!existingSelection) {
          const newSelection: SelectedVariant = {
            variantName: variant.name,
            optionValue: option.value,
          };

          // Auto-select sub-variants if they exist and have single options
          if (Array.isArray(option.subVariants) && option.subVariants.length > 0) {
            const subVariants: SubVariantSelection[] = [];

            option.subVariants.forEach((subVariant: SubVariant) => {
              if (subVariant.options.length === 1) {
                const subOption = subVariant.options[0];
                const subSelection: SubVariantSelection = {
                  subVariantName: subVariant.name,
                  optionValue: subOption.value,
                };

                // Auto-select sub-sub-variants if they exist and have single options
                if (
                  Array.isArray(subOption.subSubVariants) &&
                  subOption.subSubVariants.length > 0
                ) {
                  const subSubVariants: SubSubVariantSelection[] = [];

                  subOption.subSubVariants.forEach((subSubVariant: SubSubVariant) => {
                    if (subSubVariant.options.length === 1) {
                      const subSubOption = subSubVariant.options[0];
                      subSubVariants.push({
                        subSubVariantName: subSubVariant.name,
                        optionValue: subSubOption.value,
                      });
                    }
                  });

                  if (subSubVariants.length > 0) {
                    subSelection.subSubVariants = subSubVariants;
                  }
                }

                subVariants.push(subSelection);
              }
            });

            if (subVariants.length > 0) {
              newSelection.subVariants = subVariants;
            }
          }

          autoSelectedVariants.push(newSelection);
          hasChanges = true;
        }
      }
    });

    if (hasChanges) {
      onVariantChange(autoSelectedVariants);
    }
  }, [variants, selectedVariants, onVariantChange]); // Include all dependencies

  // Early return after hooks
  if (!variants || variants.length === 0) return null;

  const handleVariantSelection = (variant: Variant, option: VariantOption) => {
    const updatedVariants = [...selectedVariants];
    const existingIndex = updatedVariants.findIndex((sv) => sv.variantName === variant.name);

    // Get the selected option to check for available sub-variants
    const selectedOption = variant.options.find((o) => o.value === option.value);
    const availableSubVariants = selectedOption?.subVariants || [];

    const newSelectedVariant: SelectedVariant = {
      variantName: variant.name,
      optionValue: option.value,
    };

    // Always auto-select first available option for all sub-variants
    if (availableSubVariants.length > 0) {
      const subVariants: SubVariantSelection[] = [];

      availableSubVariants.forEach((subVariant: SubVariant) => {
        if (subVariant.options && subVariant.options.length > 0) {
          // Always select the first option
          const subOption = subVariant.options[0];
          const newSubVariant: SubVariantSelection = {
            subVariantName: subVariant.name,
            optionValue: subOption.value,
          };

          // Auto-select sub-sub-variants if they exist
          if (Array.isArray(subOption.subSubVariants) && subOption.subSubVariants.length > 0) {
            const subSubVariants: SubSubVariantSelection[] = [];

            subOption.subSubVariants.forEach((subSubVariant: SubSubVariant) => {
              if (subSubVariant.options && subSubVariant.options.length > 0) {
                const subSubOption = subSubVariant.options[0];
                subSubVariants.push({
                  subSubVariantName: subSubVariant.name,
                  optionValue: subSubOption.value,
                });
              }
            });

            if (subSubVariants.length > 0) {
              newSubVariant.subSubVariants = subSubVariants;
            }
          }

          subVariants.push(newSubVariant);
        }
      });

      if (subVariants.length > 0) {
        newSelectedVariant.subVariants = subVariants;
      }
    }

    if (existingIndex >= 0) {
      updatedVariants[existingIndex] = newSelectedVariant;
    } else {
      updatedVariants.push(newSelectedVariant);
    }

    onVariantChange(updatedVariants);
  };

  const handleSubVariantSelection = (
    parentVariantName: string,
    subVariant: SubVariant,
    subOption: SubVariantOption,
  ) => {
    const updatedVariants = [...selectedVariants];
    const parentIndex = updatedVariants.findIndex((sv) => sv.variantName === parentVariantName);

    if (parentIndex >= 0) {
      const parent = updatedVariants[parentIndex];
      const subVariants = parent.subVariants || [];
      const subIndex = subVariants.findIndex((sv) => sv.subVariantName === subVariant.name);

      const newSubVariant: SubVariantSelection = {
        subVariantName: subVariant.name,
        optionValue: subOption.value,
      };

      // Auto-select sub-sub-variants if they exist
      if (Array.isArray(subOption.subSubVariants) && subOption.subSubVariants.length > 0) {
        const subSubVariants: SubSubVariantSelection[] = [];

        subOption.subSubVariants.forEach((subSubVariant: SubSubVariant) => {
          if (subSubVariant.options && subSubVariant.options.length > 0) {
            // Always select the first option
            const subSubOption = subSubVariant.options[0];
            subSubVariants.push({
              subSubVariantName: subSubVariant.name,
              optionValue: subSubOption.value,
            });
          }
        });

        if (subSubVariants.length > 0) {
          newSubVariant.subSubVariants = subSubVariants;
        }
      }

      if (subIndex >= 0) {
        subVariants[subIndex] = newSubVariant;
      } else {
        subVariants.push(newSubVariant);
      }

      updatedVariants[parentIndex] = {
        ...parent,
        subVariants: subVariants,
      };

      onVariantChange(updatedVariants);
    }
  };

  const handleSubSubVariantSelection = (
    parentVariantName: string,
    subVariantName: string,
    subSubVariant: SubSubVariant,
    subSubOption: SubSubVariantOption,
  ) => {
    const updatedVariants = [...selectedVariants];
    const parentIndex = updatedVariants.findIndex((sv) => sv.variantName === parentVariantName);

    if (parentIndex >= 0) {
      const parent = updatedVariants[parentIndex];
      const subVariants = parent.subVariants || [];
      const subIndex = subVariants.findIndex((sv) => sv.subVariantName === subVariantName);

      if (subIndex >= 0) {
        const subVar = subVariants[subIndex];
        const subSubVariants = subVar.subSubVariants || [];
        const subSubIndex = subSubVariants.findIndex(
          (ssv) => ssv.subSubVariantName === subSubVariant.name,
        );

        const newSubSubVariant = {
          subSubVariantName: subSubVariant.name,
          optionValue: subSubOption.value,
        };

        if (subSubIndex >= 0) {
          subSubVariants[subSubIndex] = newSubSubVariant;
        } else {
          subSubVariants.push(newSubSubVariant);
        }

        subVariants[subIndex] = {
          ...subVar,
          subSubVariants: subSubVariants,
        };

        updatedVariants[parentIndex] = {
          ...parent,
          subVariants: subVariants,
        };

        onVariantChange(updatedVariants);
      }
    }
  };

  const isOptionSelected = (variantName: string, optionValue: string): boolean => {
    return selectedVariants.some(
      (sv) => sv.variantName === variantName && sv.optionValue === optionValue,
    );
  };

  const isSubOptionSelected = (
    parentVariantName: string,
    subVariantName: string,
    optionValue: string,
  ): boolean => {
    const parent = selectedVariants.find((sv) => sv.variantName === parentVariantName);
    return (
      parent?.subVariants?.some(
        (sv) => sv.subVariantName === subVariantName && sv.optionValue === optionValue,
      ) || false
    );
  };

  const isSubSubOptionSelected = (
    parentVariantName: string,
    subVariantName: string,
    subSubVariantName: string,
    optionValue: string,
  ): boolean => {
    const parent = selectedVariants.find((sv) => sv.variantName === parentVariantName);
    const subVar = parent?.subVariants?.find((sv) => sv.subVariantName === subVariantName);
    return (
      subVar?.subSubVariants?.some(
        (ssv) => ssv.subSubVariantName === subSubVariantName && ssv.optionValue === optionValue,
      ) || false
    );
  };

  const getSelectedOption = (variantName: string): SelectedVariant | undefined => {
    return selectedVariants.find((sv) => sv.variantName === variantName);
  };

  // Helper function to check if a value is a color (RGB, RGBA, or HEX)
  const isColorValue = (value: string): boolean => {
    if (!value) return false;

    // Check for hex colors (3 or 6 digits)
    if (/^#([0-9A-F]{3}){1,2}$/i.test(value)) return true;

    // Check for rgb/rgba colors with flexible spacing
    if (/^rgba?\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*(,\s*[01]?\.?\d*)?\s*\)$/i.test(value))
      return true;

    // Check for comma-separated RGB values like "255,0,0"
    if (/^\d{1,3},\s*\d{1,3},\s*\d{1,3}$/.test(value)) {
      const parts = value.split(',').map((p) => parseInt(p.trim()));
      return parts.every((p) => p >= 0 && p <= 255);
    }

    // Check for space-separated RGB values like "255 0 0"
    if (/^\d{1,3}\s+\d{1,3}\s+\d{1,3}$/.test(value)) {
      const parts = value.split(/\s+/).map((p) => parseInt(p));
      return parts.every((p) => p >= 0 && p <= 255);
    }

    // Check for named colors (extended list)
    const namedColors = [
      'red',
      'blue',
      'green',
      'yellow',
      'black',
      'white',
      'gray',
      'grey',
      'orange',
      'purple',
      'pink',
      'brown',
      'cyan',
      'magenta',
      'lime',
      'maroon',
      'navy',
      'olive',
      'teal',
      'silver',
      'gold',
      'indigo',
      'violet',
    ];
    if (namedColors.includes(value.toLowerCase())) return true;

    return false;
  };

  // Helper function to normalize color value for display
  const normalizeColorValue = (value: string): string => {
    if (!value) return '#000000';

    // Trim whitespace
    const trimmedValue = value.trim();

    // If it's already a valid color format, return as is
    if (trimmedValue.startsWith('#') || trimmedValue.startsWith('rgb')) {
      return trimmedValue;
    }

    // If it's comma-separated RGB values like "255,0,0" or "255, 0, 0"
    if (/^\d{1,3},\s*\d{1,3},\s*\d{1,3}$/.test(trimmedValue)) {
      const parts = trimmedValue.split(',').map((p) => p.trim());
      return `rgb(${parts.join(', ')})`;
    }

    // If it's space-separated RGB values like "255 0 0"
    if (/^\d{1,3}\s+\d{1,3}\s+\d{1,3}$/.test(trimmedValue)) {
      const parts = trimmedValue.split(/\s+/);
      return `rgb(${parts.join(', ')})`;
    }

    // If it's a named color, return as is
    const namedColors = [
      'red',
      'blue',
      'green',
      'yellow',
      'black',
      'white',
      'gray',
      'grey',
      'orange',
      'purple',
      'pink',
      'brown',
      'cyan',
      'magenta',
      'lime',
      'maroon',
      'navy',
      'olive',
      'teal',
      'silver',
      'gold',
      'indigo',
      'violet',
    ];
    if (namedColors.includes(trimmedValue.toLowerCase())) {
      return trimmedValue.toLowerCase();
    }

    return trimmedValue;
  };

  // Helper function to create gradient from RGB color
  const createGradientFromColor = (color: string): string => {
    // If it's already a gradient, return as is
    if (color.includes('gradient')) return color;

    try {
      // For RGB colors, create a subtle gradient
      if (color.startsWith('rgb')) {
        // Extract RGB values
        const rgbMatch = color.match(/rgb\((\d+),\s*(\d+),\s*(\d+)\)/);
        if (rgbMatch) {
          const [, r, g, b] = rgbMatch;
          const rNum = parseInt(r);
          const gNum = parseInt(g);
          const bNum = parseInt(b);

          const baseColor = `rgb(${rNum}, ${gNum}, ${bNum})`;
          // Create a lighter version for gradient (add 20 to each channel, capped at 255)
          const lighterColor = `rgb(${Math.min(255, rNum + 20)}, ${Math.min(255, gNum + 20)}, ${Math.min(255, bNum + 20)})`;
          // Create a darker version for depth
          const darkerColor = `rgb(${Math.max(0, rNum - 15)}, ${Math.max(0, gNum - 15)}, ${Math.max(0, bNum - 15)})`;

          return `linear-gradient(135deg, ${lighterColor} 0%, ${baseColor} 50%, ${darkerColor} 100%)`;
        }
      }

      // For hex colors, create a subtle gradient
      if (color.startsWith('#')) {
        // Convert hex to RGB for gradient calculation
        const hex = color.replace('#', '');
        let r, g, b;

        if (hex.length === 3) {
          // Short hex format (#RGB)
          r = parseInt(hex.charAt(0) + hex.charAt(0), 16);
          g = parseInt(hex.charAt(1) + hex.charAt(1), 16);
          b = parseInt(hex.charAt(2) + hex.charAt(2), 16);
        } else if (hex.length === 6) {
          // Long hex format (#RRGGBB)
          r = parseInt(hex.substr(0, 2), 16);
          g = parseInt(hex.substr(2, 2), 16);
          b = parseInt(hex.substr(4, 2), 16);
        } else {
          return color; // Invalid hex format
        }

        const baseColor = color;
        const lighterColor = `rgb(${Math.min(255, r + 20)}, ${Math.min(255, g + 20)}, ${Math.min(255, b + 20)})`;
        const darkerColor = `rgb(${Math.max(0, r - 15)}, ${Math.max(0, g - 15)}, ${Math.max(0, b - 15)})`;

        return `linear-gradient(135deg, ${lighterColor} 0%, ${baseColor} 50%, ${darkerColor} 100%)`;
      }

      // For named colors, create a simple radial gradient
      const namedColors = [
        'red',
        'blue',
        'green',
        'yellow',
        'black',
        'white',
        'gray',
        'grey',
        'orange',
        'purple',
        'pink',
        'brown',
        'cyan',
        'magenta',
        'lime',
        'maroon',
        'navy',
        'olive',
        'teal',
        'silver',
        'gold',
        'indigo',
        'violet',
      ];

      if (namedColors.includes(color.toLowerCase())) {
        return `radial-gradient(circle at 30% 30%, rgba(255,255,255,0.3) 0%, ${color} 70%)`;
      }
    } catch (error) {
      console.warn('Error creating gradient for color:', color, error);
    }

    return color;
  };

  // Helper function to get background style for a color value
  const getColorStyle = (value: string, label?: string) => {
    // Special case: if label is "RGB", show linear gradient regardless of color value
    if (label && label.toLowerCase() === 'rgb') {
      return {
        background:
          'linear-gradient(45deg, rgba(255, 80, 80, 0.8) 0%, rgba(255, 120, 0, 0.8) 20%, rgba(80, 255, 120, 0.8) 50%, rgba(80, 120, 255, 0.8) 80%, rgba(150, 80, 255, 0.8) 100%)',
        border: '2px solid #d1d5db',
      };
    }

    const normalizedValue = normalizeColorValue(value);

    if (isColorValue(normalizedValue)) {
      const gradient = createGradientFromColor(normalizedValue);
      const style: React.CSSProperties = {
        background: gradient,
        // Fallback to solid color if gradient fails
        backgroundColor: normalizedValue,
      };

      // Add border for white/light colors for better visibility
      if (
        normalizedValue === '#ffffff' ||
        normalizedValue === 'white' ||
        normalizedValue === 'rgb(255, 255, 255)' ||
        normalizedValue === 'rgba(255, 255, 255, 1)'
      ) {
        style.border = '2px solid #e5e7eb';
      } else {
        // Add subtle border for all colors for better definition
        style.border = '1px solid rgba(0,0,0,0.1)';
      }

      return style;
    }

    return {};
  };

  return (
    <div className="space-y-6">
      {variants.map((variant) => {
        const selectedOption = getSelectedOption(variant.name);

        const isColorVariant =
          variant.type === 'color' ||
          variant.name.toLowerCase().includes('color') ||
          variant.name.toLowerCase().includes('colour') ||
          // Also check if any of the option values look like colors
          variant.options.some((opt) => isColorValue(normalizeColorValue(opt.value)));

        return (
          <div key={variant.name} className="space-y-4">
            <h4 className="font-semibold text-lg py-2 ">{variant.name}</h4>
            <div className="flex gap-3 flex-wrap">
              {' '}
              {variant.options.map((option: VariantOption) => {
                const isSelected = isOptionSelected(variant.name, option.value);

                // Only consider out of stock if it's a leaf node (no sub-variants) and has 0 stock
                const hasSubVariants =
                  Array.isArray(option.subVariants) && option.subVariants.length > 0;
                const isOutOfStock = !hasSubVariants && (option.stock || 0) <= 0;

                if (isColorVariant) {
                  const colorStyle = getColorStyle(option.value, option.label);
                  const hasValidColor = Object.keys(colorStyle).length > 0;

                  return (
                    <button
                      key={`${variant.name}-${option.value}`}
                      disabled={isOutOfStock}
                      onClick={() => handleVariantSelection(variant, option)}
                      className={`w-12 h-12 rounded-full border-2 transition-all duration-200 relative ${
                        isSelected
                          ? 'border-blue-500 ring-2 ring-blue-200 scale-105'
                          : 'border-gray-300 hover:border-gray-400 hover:scale-105'
                      } ${isOutOfStock ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                      style={hasValidColor ? colorStyle : { backgroundColor: '#f3f4f6' }}
                      title={`${option.label || option.value}${isOutOfStock ? ' (Out of Stock)' : hasSubVariants ? '' : ` - ${option.stock} left`}`}
                    >
                      {!hasValidColor && (
                        <span className="text-xs text-gray-600 font-medium">
                          {(option.label || option.value).substring(0, 2)}
                        </span>
                      )}
                    </button>
                  );
                } else {
                  // Regular variant - simple button
                  const isColor = isColorValue(option.value);

                  return (
                    <button
                      key={option.value}
                      type="button"
                      className={`relative flex items-center justify-center rounded-md border px-3 py-2 text-sm font-medium focus:outline-none transition-colors duration-150 ${
                        isSelected
                          ? isColor
                            ? 'border-blue-500 ring-2 ring-blue-200'
                            : 'border-transparent text-white shadow-sm bg-gray-800'
                          : 'border-gray-300 text-gray-900 hover:bg-gray-50'
                      }`}
                      style={isColor ? getColorStyle(option.value, option.label) : {}}
                      onClick={() => handleVariantSelection(variant, option)}
                    >
                      <span
                        className={`${isSelected && isColor ? 'text-white mix-blend-difference font-semibold' : ''}`}
                      >
                        {option.label || option.value}
                      </span>
                    </button>
                  );
                }
              })}
            </div>

            {/* Show sub-variants if main variant is selected */}
            {selectedOption &&
              (() => {
                const selectedMainOption = variant.options.find(
                  (o) => o.value === selectedOption.optionValue,
                );

                if (
                  Array.isArray(selectedMainOption?.subVariants) &&
                  selectedMainOption.subVariants.length > 0
                ) {
                  return (
                    <div className="mt-4">
                      <div className="space-y-4">
                        {selectedMainOption.subVariants.map((subVariant) => {
                          const isSubColorVariant =
                            subVariant.type === 'color' ||
                            subVariant.name.toLowerCase().includes('color') ||
                            subVariant.name.toLowerCase().includes('colour') ||
                            // Also check if any of the sub-option values look like colors
                            subVariant.options.some((opt) =>
                              isColorValue(normalizeColorValue(opt.value)),
                            );

                          return (
                            <div key={subVariant._id}>
                              <h5 className="text-md font-medium text-gray-600 mb-2">
                                {subVariant.name}
                              </h5>
                              <div className="flex gap-2 flex-wrap">
                                {subVariant.options.map((subOption) => {
                                  const isSubSelected = isSubOptionSelected(
                                    variant.name,
                                    subVariant.name,
                                    subOption.value,
                                  );
                                  // Only consider out of stock if it's a leaf node (no sub-sub-variants) and has 0 stock
                                  const hasSubSubVariants =
                                    Array.isArray(subOption.subSubVariants) &&
                                    subOption.subSubVariants.length > 0;
                                  const isSubOutOfStock =
                                    !hasSubSubVariants && (subOption.stock || 0) <= 0;

                                  if (isSubColorVariant) {
                                    // Sub-variant color - round button with proper color display
                                    const colorStyle = getColorStyle(
                                      subOption.value,
                                      subOption.label,
                                    );
                                    const hasValidColor = Object.keys(colorStyle).length > 0;

                                    // Debug logging for sub-variant colors
                                    if (process.env.NODE_ENV === 'development') {
                                      console.log('Sub-variant color processing:', {
                                        subVariantName: subVariant.name,
                                        subOptionValue: subOption.value,
                                        subOptionLabel: subOption.label,
                                        normalizedValue: normalizeColorValue(subOption.value),
                                        isValidColor: isColorValue(
                                          normalizeColorValue(subOption.value),
                                        ),
                                        hasValidColor,
                                        colorStyle,
                                      });
                                    }

                                    return (
                                      <button
                                        key={subOption._id}
                                        disabled={isSubOutOfStock}
                                        onClick={() =>
                                          handleSubVariantSelection(
                                            variant.name,
                                            subVariant,
                                            subOption,
                                          )
                                        }
                                        className={`w-10 h-10 rounded-full transition-all duration-200 relative ${
                                          isSubSelected
                                            ? 'ring-2 ring-blue-500 ring-offset-1 scale-105'
                                            : 'hover:scale-105 hover:ring-1 hover:ring-gray-300'
                                        } ${
                                          isSubOutOfStock
                                            ? 'opacity-50 cursor-not-allowed'
                                            : 'cursor-pointer'
                                        }`}
                                        style={
                                          hasValidColor
                                            ? colorStyle
                                            : {
                                                backgroundColor: '#f3f4f6',
                                                border: '2px solid #e5e7eb',
                                              }
                                        }
                                        title={`${subOption.label || subOption.value}${isSubOutOfStock ? ' (Out of Stock)' : hasSubSubVariants ? '' : ` - ${subOption.stock} left`}`}
                                      >
                                        {!hasValidColor && (
                                          <span className="text-xs text-gray-600 font-medium">
                                            {(subOption.label || subOption.value).substring(0, 2)}
                                          </span>
                                        )}
                                      </button>
                                    );
                                  } else {
                                    // Regular sub-variant - simple tag button
                                    return (
                                      <button
                                        key={subOption._id}
                                        onClick={() =>
                                          !isSubOutOfStock &&
                                          handleSubVariantSelection(
                                            variant.name,
                                            subVariant,
                                            subOption,
                                          )
                                        }
                                        disabled={isSubOutOfStock}
                                        className={`px-4 py-2 rounded-lg border text-sm font-medium transition-all ${
                                          isSubSelected
                                            ? 'border-blue-500 bg-black text-white '
                                            : 'border-gray-300 bg-white text-gray-700 hover:border-gray-400'
                                        } ${
                                          isSubOutOfStock
                                            ? 'opacity-50 cursor-not-allowed'
                                            : 'cursor-pointer'
                                        }`}
                                      >
                                        {subOption.label}
                                      </button>
                                    );
                                  }
                                })}
                              </div>

                              {/* Show sub-sub-variants if sub-variant is selected */}
                              {(() => {
                                const selectedSubVariant = selectedOption.subVariants?.find(
                                  (sv) => sv.subVariantName === subVariant.name,
                                );
                                const selectedSubOption = subVariant.options.find(
                                  (so) => so.value === selectedSubVariant?.optionValue,
                                );

                                if (
                                  selectedSubVariant &&
                                  Array.isArray(selectedSubOption?.subSubVariants) &&
                                  selectedSubOption.subSubVariants.length > 0
                                ) {
                                  return (
                                    <div className="py-3">
                                      {selectedSubOption.subSubVariants.map((subSubVariant) => {
                                        const isSubSubColorVariant =
                                          subSubVariant.type === 'color' ||
                                          subSubVariant.name.toLowerCase().includes('color') ||
                                          subSubVariant.name.toLowerCase().includes('colour') ||
                                          // Also check if any of the sub-sub-option values look like colors
                                          subSubVariant.options.some((opt) =>
                                            isColorValue(normalizeColorValue(opt.value)),
                                          );

                                        return (
                                          <div key={subSubVariant._id} className="space-y-1">
                                            <span className="text-md font-medium">
                                              {subSubVariant.name}
                                            </span>
                                            <div
                                              className={
                                                isSubSubColorVariant
                                                  ? 'flex gap-1 flex-wrap'
                                                  : 'grid grid-cols-3 gap-1'
                                              }
                                            >
                                              {subSubVariant.options.map((subSubOption) => {
                                                const isSubSubSelected = isSubSubOptionSelected(
                                                  variant.name,
                                                  subVariant.name,
                                                  subSubVariant.name,
                                                  subSubOption.value,
                                                );
                                                // Sub-sub-options are always leaf nodes, so check stock normally
                                                const isSubSubOutOfStock =
                                                  (subSubOption.stock || 0) <= 0;

                                                if (isSubSubColorVariant) {
                                                  // Sub-sub-variant color - round button with proper color display
                                                  const colorStyle = getColorStyle(
                                                    subSubOption.value,
                                                    subSubOption.label,
                                                  );
                                                  const hasValidColor =
                                                    Object.keys(colorStyle).length > 0;

                                                  return (
                                                    <button
                                                      key={subSubOption._id}
                                                      disabled={isSubSubOutOfStock}
                                                      onClick={() =>
                                                        handleSubSubVariantSelection(
                                                          variant.name,
                                                          subVariant.name,
                                                          subSubVariant,
                                                          subSubOption,
                                                        )
                                                      }
                                                      className={cn(
                                                        'relative w-8 h-8 rounded-full transition-all',
                                                        isSubSubSelected
                                                          ? 'ring-2 ring-black ring-offset-1'
                                                          : 'hover:scale-105',
                                                        isSubSubOutOfStock
                                                          ? 'opacity-50 cursor-not-allowed'
                                                          : 'cursor-pointer',
                                                      )}
                                                      style={
                                                        hasValidColor
                                                          ? colorStyle
                                                          : {
                                                              backgroundColor: '#f3f4f6',
                                                              border: '2px solid #e5e7eb',
                                                            }
                                                      }
                                                      title={`${subSubOption.label || subSubOption.value}${isSubSubOutOfStock ? ' (Out of Stock)' : ` - ${subSubOption.stock} left`}`}
                                                    >
                                                      {!hasValidColor && (
                                                        <span className="text-xs text-gray-500 font-medium">
                                                          {(
                                                            subSubOption.label || subSubOption.value
                                                          ).substring(0, 1)}
                                                        </span>
                                                      )}
                                                    </button>
                                                  );
                                                } else {
                                                  // Regular sub-sub-variant - simple tag button
                                                  return (
                                                    <button
                                                      key={subSubOption._id}
                                                      onClick={() =>
                                                        !isSubSubOutOfStock &&
                                                        handleSubSubVariantSelection(
                                                          variant.name,
                                                          subVariant.name,
                                                          subSubVariant,
                                                          subSubOption,
                                                        )
                                                      }
                                                      disabled={isSubSubOutOfStock}
                                                      className={`py-1 rounded-lg border text-sm font-medium transition-all ${
                                                        isSubSubSelected
                                                          ? 'border-blue-500'
                                                          : 'border-gray-300 bg-white text-gray-700 hover:border-gray-400'
                                                      } ${
                                                        isSubSubOutOfStock
                                                          ? 'opacity-50 cursor-not-allowed'
                                                          : 'cursor-pointer'
                                                      }`}
                                                    >
                                                      {subSubOption.label}
                                                    </button>
                                                  );
                                                }
                                              })}
                                            </div>
                                          </div>
                                        );
                                      })}
                                    </div>
                                  );
                                }
                                return null;
                              })()}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                }
                return null;
              })()}
          </div>
        );
      })}
    </div>
  );
};

export default VariantSelector;
