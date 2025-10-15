'use client';

import React from 'react';
import { generateConfigurationSummary, ProductConfiguration } from '@/lib/productVariants';
import { Badge } from './ui/badge';

interface PriceSummaryProps {
  configuration: ProductConfiguration;
  className?: string;
  discountPercent?: number;
  saleInfo?: {
    discountPercent: number;
    appliesToVariants: boolean;
  };
}

const PriceSummary: React.FC<PriceSummaryProps> = ({
  configuration,
  className = '',
  discountPercent = 0,
  saleInfo,
}) => {
  const summary = generateConfigurationSummary(configuration);
  const hasVariants = summary.variants.length > 0;
  const hasAddons = summary.addons.length > 0;
  const addonsTotal = summary.addons.reduce((sum, addon) => sum + addon.price, 0);
  
  // Calculate base variant price (without addons)
  const variantPrice = summary.totalPrice - addonsTotal;
  
  // Get the effective discount percentage (from props or saleInfo)
  const effectiveDiscount = saleInfo?.discountPercent || discountPercent || 0;
  // const pct = Math.max(0, Math.min(95, Math.round(effectiveDiscount)));
  
  // Calculate discounted prices
  const discountedVariantPrice = effectiveDiscount > 0 
    ? variantPrice * (1 - effectiveDiscount / 100)
    : variantPrice;
    
  const discountedTotal = discountedVariantPrice + addonsTotal;
  const discountAmount = variantPrice - discountedVariantPrice;

  if (!hasVariants && !hasAddons) {
    return (
      <div className={`bg-gray-50 rounded-lg p-4 ${className}`}>
        <div className="flex justify-between items-center">
          <span className="font-semibold text-lg">Total Price:</span>
          <span className="font-bold text-2xl text-blue-600">
            Rs. 0
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className={`bg-gray-50 rounded-lg p-4 space-y-3 ${className}`}>
      <h4 className="font-semibold text-lg border-b border-gray-200 pb-2">Price Breakdown</h4>

      {/* Base Price */}
      {/* Variant Price Changes */}
      {/* hasVariants && variantPriceChange !== 0 && (
        <div className="flex justify-between items-center">
          <span>Variant Adjustments:</span>
          <span className={variantPriceChange > 0 ? 'text-red-600' : 'text-green-600'}>
            {variantPriceChange > 0 ? '+' : ''}Rs. {variantPriceChange.toLocaleString()}
          </span>
        </div>
      ) */}

      {/* Selected Variants */}
      {hasVariants && (
        <div className="space-y-2">
          <span className="text-sm font-medium text-gray-600">Selected Options:</span>
          {summary.variants.map((variant, index) => (
            <div key={index} className="space-y-2">
              {/* Main variant */}
              <div className="flex items-center text-sm gap-2">
                <span className="font-semibold">{variant.name}:</span>
                <Badge className="bg-(--color-logo)">{variant.value}</Badge>
              </div>
              
              {/* Sub-variants */}
              {variant.subVariants && variant.subVariants.length > 0 && (
                <div className="pl-4 space-y-2">
                  {variant.subVariants.map((subVar, subIndex) => (
                    <div key={`${index}-${subIndex}`} className="space-y-2">
                      <div className="flex items-center text-sm gap-2">
                        <span className="font-medium text-gray-600">{subVar.name}:</span>
                        <Badge variant="outline">{subVar.option}</Badge>
                      </div>
                      
                      {/* Sub-sub-variants */}
                      {subVar.subSubVariants && subVar.subSubVariants.length > 0 && (
                        <div className="pl-4 space-y-1">
                          {subVar.subSubVariants.map((subSubVar, subSubIndex) => (
                            <div 
                              key={`${index}-${subIndex}-${subSubIndex}`} 
                              className="flex items-center text-sm gap-2"
                            >
                              <span className="text-gray-500">{subSubVar.name}:</span>
                              <Badge variant="secondary">{subSubVar.option}</Badge>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Add-ons */}
      {hasAddons && (
        <div className="space-y-1">
          <span className="text-sm font-medium text-gray-600">Add-ons:</span>
          {summary.addons.map((addon, index) => (
            <div key={index} className="flex justify-between items-center text-sm pl-2">
              <span>
                {addon.name}: {addon.option}
                {addon.quantity > 1 && ` (×${addon.quantity})`}
              </span>
              <span className="text-blue-600">
                +Rs. {addon.price.toLocaleString()}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Total */}
      <div className="border-t border-gray-200 pt-3 space-y-2">
        {effectiveDiscount > 0 && (
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">Original Price:</span>
            <span className="text-sm text-gray-500 line-through">
              Rs. {(variantPrice + addonsTotal).toLocaleString()}
            </span>
          </div>
        )}
        {effectiveDiscount > 0 && (
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">
              Discount ({effectiveDiscount}%):
              {saleInfo?.appliesToVariants && ' (applied to variants)'}
            </span>
            <span className="text-red-600 font-medium">
              -Rs. {discountAmount.toFixed(2).replace(/\.00$/, '')}
            </span>
          </div>
        )}
        {hasAddons && (
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">Add-ons:</span>
            <span className="text-blue-600">
              +Rs. {addonsTotal.toLocaleString()}
            </span>
          </div>
        )}
        <div className="flex justify-between items-center pt-2 border-t border-gray-200">
          <span className="font-semibold text-lg">Total Price:</span>
          <div className="flex flex-col items-end">
            <span className="font-bold text-2xl text-blue-600">
              Rs. {discountedTotal.toFixed(2).replace(/\.00$/, '')}
            </span>
            {effectiveDiscount > 0 && (
              <span className="text-xs text-green-600">
                You save Rs. {discountAmount.toFixed(2).replace(/\.00$/, '')}
              </span>
            )}
          </div>
        </div>
      </div>


    </div>
  );
};

export default PriceSummary;
