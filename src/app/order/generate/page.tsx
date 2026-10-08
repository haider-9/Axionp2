'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { useCart } from '@/contexts/CartContext';
import { useAuth } from '@/contexts/AuthContext';
import { formatPhoneNumber, getImageUrl } from '@/lib/utils';
import Image from 'next/image';
import { toast } from 'sonner';
import { trackBeginCheckout, trackPurchase } from '@/lib/analytics';
import CouponDialog from '@/components/CouponDialog';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import Loading from '@/loading';
import { ScrollArea } from '@/components/ui/scroll-area';

interface CustomerDetails {
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
}

const OrderGeneratePage = () => {
  const router = useRouter();
  const { cartItems, getTotalPrice, clearCart } = useCart();
  const { user } = useAuth();
  const [showPaymentDialog, setShowPaymentDialog] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'easypaisa' | 'bank'>('easypaisa');
  const [customerDetails, setCustomerDetails] = useState<CustomerDetails>({
    name: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    postalCode: '',
  });
  
  // Coupon state
  const [appliedCoupon, setAppliedCoupon] = useState<any>(null);
  const [discountAmount, setDiscountAmount] = useState(0);

  // Check authentication and pre-fill user data
  useEffect(() => {
    if (!user) {
      router.push('/login');
      return;
    }

    // Pre-fill form with user data
    setCustomerDetails({
      name: user.name || '',
      email: user.email || '',
      phone: user.phone || '',
      address: user.address || '',
      city: user.city || '',
      postalCode: user.postalCode || '',
    });
  }, [user, router]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setCustomerDetails((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const validateForm = () => {
    return Object.values(customerDetails).every((value) => value.trim() !== '');
  };

  // Handle coupon application
  const handleCouponApplied = (couponData: any) => {
    if (couponData) {
      setAppliedCoupon(couponData);
      setDiscountAmount(couponData.discountAmount || 0);
    } else {
      setAppliedCoupon(null);
      setDiscountAmount(0);
    }
  };

  // Calculate final total with discount
  const getFinalTotal = () => {
    const subtotal = getTotalPrice();
    return Math.max(0, subtotal - discountAmount);
  };

  const handlePayNow = () => {
    if (!validateForm()) {
      toast.error('Please fill in all fields');
      return;
    }

    // GA4: track begin_checkout (checkout funnel start)
    trackBeginCheckout('PKR', getFinalTotal(), cartItems.map(item => ({
      item_id: item._id,
      item_name: item.name,
      price: item.price,
      quantity: item.quantity,
    })));

    setShowPaymentDialog(true);
  };

  const handlePaymentConfirm = async () => {
    const orderData = {
      user: user?.id || null,
      orderItems: cartItems.map((item) => ({
        product: item._id,
        name: item.name,
        qty: item.quantity,
        quantity: item.quantity,
        price: item.price,
        color: item.color || '',
        size: item.size || 'Standard',
        image: item.image,
        variants: item.variants || [],
        saleName: item.saleName || undefined,
        salePercent: typeof item.salePercent === 'number' ? item.salePercent : undefined,
      })),
      shippingAddress: {
        fullName: customerDetails.name,
        address: customerDetails.address,
        city: customerDetails.city,
        postalCode: customerDetails.postalCode,
        phone: customerDetails.phone,
      },
      paymentMethod: paymentMethod === 'easypaisa' ? 'easypaisa' : 'Bank Transfer',
      itemsPrice: getTotalPrice(),
      discountAmount: discountAmount,
      couponCode: appliedCoupon?.coupon?.code || null,
      couponId: appliedCoupon?.coupon?._id || null,
      shippingPrice: 0,
      taxPrice: 0,
      totalPrice: getFinalTotal(),
      customerEmail: customerDetails.email,
      isPaid: true,
      paidAt: new Date().toISOString(),
    };

    // Capture values before clearCart() wipes them
    const finalTotal = getFinalTotal();
    const itemsSnapshot = cartItems.map(item => ({
      item_id: item._id,
      item_name: item.name,
      price: item.price,
      quantity: item.quantity,
    }));

    const orderPromise = fetch('/api/orders', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(orderData),
    }).then(async (response) => {
      const result = await response.json();
      if (!result.success) {
        throw new Error(result.details || result.error || 'Failed to place order');
      }
      return result;
    });

    toast.promise(orderPromise, {
      loading: 'Processing your order...',
      success: async (result) => {
        // Mark coupon as used if one was applied
        if (appliedCoupon?.coupon?._id) {
          try {
            await fetch('/api/coupons/use', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ couponId: appliedCoupon.coupon._id })
            });
          } catch (error) {
            console.error('Failed to mark coupon as used:', error);
          }
        }
        
        clearCart();
        setShowPaymentDialog(false);

        // GA4: track purchase with order ID from API response
        trackPurchase(
          result?.data?.orderId || result?.data?._id || 'unknown',
          finalTotal,
          'PKR',
          itemsSnapshot,
        );

        return 'Order placed successfully!';
      },
      error: (error) => {
        setShowPaymentDialog(false);
        return `Failed to place order: ${error.message}`;
      },
    });
  };

  // Show loading while checking authentication
  if (!user) {
    return <Loading />;
  }

  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Your cart is empty</h1>
          <Button
            onClick={() => router.push('/')}
            className="bg-(--color-logo) hover:bg-(--color-logo)/90 text-white"
          >
            Continue Shopping
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen  py-8">
      <div className="max-w-[85rem] mx-auto px-4">
        <h1 className="text-3xl font-bold mb-8">Complete Your Order</h1>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Customer Details Form */}
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-xl font-semibold mb-6">Shipping Information</h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Full Name *</label>
                <input
                  type="text"
                  name="name"
                  value={customerDetails.name}
                  onChange={handleInputChange}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter your full name"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Email Address *</label>
                <input
                  type="email"
                  name="email"
                  value={customerDetails.email}
                  onChange={handleInputChange}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter your email"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Phone Number *</label>
                <input
                  type="tel"
                  name="phone"
                  value={customerDetails.phone}
                  onChange={handleInputChange}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter your phone number"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Address *</label>
                <textarea
                  name="address"
                  value={customerDetails.address}
                  onChange={handleInputChange}
                  rows={3}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter your complete address"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">City *</label>
                  <input
                    type="text"
                    name="city"
                    value={customerDetails.city}
                    onChange={handleInputChange}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="City"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Postal Code *</label>
                  <input
                    type="text"
                    name="postalCode"
                    value={customerDetails.postalCode}
                    onChange={handleInputChange}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Postal Code"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Order Summary */}
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-xl font-semibold mb-6">Order Summary</h2>

            <div className="space-y-4 mb-6">
              {cartItems.map((item, index) => (
                <div
                  key={`${item._id}-${item.color}-${item.size}-${index}`}
                  className="flex items-start sm:flex-row flex-col sm:items-center space-x-4 gap-2 p-3 border rounded-lg"
                >
                  <Image
                    src={getImageUrl(item.image)}
                    alt={item.name}
                    width={60}
                    height={60}
                    className="rounded-lg object-cover"
                  />
                  <div className="flex-1">
                    <h3 className="font-medium text-sm line-clamp-2">{item.name}</h3>
                    <div className="text-sm text-gray-600 space-y-1">
                      {/* Show sale info (if applied) */}
                      {typeof item.salePercent === 'number' && item.salePercent > 0 && (
                        <div>
                          <p className="text-green-700 font-medium">
                            Sale{item.saleName ? `: ${item.saleName}` : ''} — {item.salePercent}%
                            OFF
                          </p>
                        </div>
                      )}

                      {/* Enhanced variant and addon details */}
                      <div className="mt-2">
                        {/* Enhanced variants with sub and subsub variants - Order page style */}
                        {item.variants && item.variants.length > 0 && (
                          <div className="space-y-2 border rounded-2xl p-2 border-l-gray-700 border-l-4 mb-2">
                            {item.variants.map((variant, idx) => (
                              <div key={idx} className="py-2">
                                {/* Main Variant */}
                                <div className="flex flex-wrap items-center gap-2 mb-2">
                                  <span className="text-sm font-medium  text-gray-600">
                                    {variant.variantName}:
                                  </span>
                                  <span className="text-sm font-semibold text-white p-1 rounded-md bg-gray-700">
                                    {variant.optionValue}
                                  </span>
                                  {typeof variant.optionDetails?.priceModifier === 'number' &&
                                    variant.optionDetails.priceModifier !== 0 && (
                                      <span className="text-xs text-gray-600">
                                        (
                                        {(variant.optionDetails?.priceModifier ?? 0) > 0 ? '+' : ''}
                                        Rs.{Math.abs(variant.optionDetails?.priceModifier)})
                                      </span>
                                    )}
                                  {variant.optionDetails?.sku && (
                                    <span className="text-xs text-gray-500">
                                      • SKU: {variant.optionDetails.sku}
                                    </span>
                                  )}
                                </div>

                                {/* Custom Properties */}
                                {variant.optionDetails?.customProperties &&
                                  Object.keys(variant.optionDetails.customProperties).length >
                                  0 && (
                                    <div className="flex flex-wrap gap-2 mb-2">
                                      {Object.entries(variant.optionDetails.customProperties).map(
                                        ([key, value]: [string, unknown]) => (
                                          <div
                                            key={key}
                                            className="bg-white px-2 py-1 rounded border border-gray-300 text-xs"
                                          >
                                            <span className="font-medium text-gray-700">
                                              {key.replace(/_/g, ' ')}:
                                            </span>{' '}
                                            <span className="text-gray-600">
                                              {typeof value === 'string'
                                                ? value
                                                : JSON.stringify(value)}
                                            </span>
                                          </div>
                                        ),
                                      )}
                                    </div>
                                  )}

                                {/* Sub-variants */}
                                {variant.subVariants && variant.subVariants.length > 0 && (
                                  <div className="mt-2 ml-4 space-y-2">
                                    {variant.subVariants.map((subVariant, subIdx) => (
                                      <div
                                        key={subIdx}
                                        className="bg-white rounded-lg p-2 border border-gray-300 border-l-4 border-l-gray-600"
                                      >
                                        <div className="flex flex-wrap items-center gap-2 mb-1">
                                          <span className="text-xs font-semibold text-gray-700 uppercase">
                                            {subVariant.subVariantName}:
                                          </span>
                                          <span className="bg-gray-700 text-white px-2 py-0.5 rounded text-sm font-medium">
                                            {subVariant.optionValue}
                                          </span>
                                          {typeof subVariant.optionDetails?.priceModifier ===
                                            'number' &&
                                            subVariant.optionDetails.priceModifier !== 0 && (
                                              <span
                                                className={`px-2 py-0.5 rounded text-xs font-semibold ${(subVariant.optionDetails?.priceModifier ?? 0) > 0
                                                  ? 'bg-orange-100 text-orange-700'
                                                  : 'bg-cyan-100 text-cyan-700'
                                                  }`}
                                              >
                                                {(subVariant.optionDetails?.priceModifier ?? 0) > 0
                                                  ? '+'
                                                  : ''}
                                                Rs.
                                                {Math.abs(subVariant.optionDetails?.priceModifier)}
                                              </span>
                                            )}
                                          {subVariant.optionDetails?.sku && (
                                            <span className="text-xs text-gray-500 bg-gray-50 px-2 py-0.5 rounded border border-gray-300">
                                              SKU: {subVariant.optionDetails.sku}
                                            </span>
                                          )}
                                        </div>

                                        {/* Sub-sub-variants */}
                                        {subVariant.subSubVariants &&
                                          subVariant.subSubVariants.length > 0 && (
                                            <div className="mt-2 ml-4 space-y-1">
                                              {subVariant.subSubVariants.map(
                                                (subSubVariant, subSubIdx) => (
                                                  <div
                                                    key={subSubIdx}
                                                    className="bg-gray-50 rounded px-2 py-1 border border-gray-300 border-l-2 border-l-gray-500 flex flex-wrap items-center gap-2"
                                                  >
                                                    <span className="text-xs font-semibold text-gray-700">
                                                      {subSubVariant.subSubVariantName}:
                                                    </span>
                                                    <span className="bg-gray-600 text-white px-2 py-0.5 rounded text-xs font-medium">
                                                      {subSubVariant.optionValue}
                                                    </span>
                                                    {typeof subSubVariant.optionDetails
                                                      ?.priceModifier === 'number' &&
                                                      subSubVariant.optionDetails.priceModifier !==
                                                      0 && (
                                                        <span
                                                          className={`px-1.5 py-0.5 rounded text-xs font-semibold ${(subSubVariant.optionDetails
                                                            ?.priceModifier ?? 0) > 0
                                                            ? 'bg-pink-100 text-pink-700'
                                                            : 'bg-teal-100 text-teal-700'
                                                            }`}
                                                        >
                                                          {(subSubVariant.optionDetails
                                                            ?.priceModifier ?? 0) > 0
                                                            ? '+'
                                                            : ''}
                                                          Rs.
                                                          {Math.abs(
                                                            subSubVariant.optionDetails
                                                              ?.priceModifier,
                                                          )}
                                                        </span>
                                                      )}
                                                    {subSubVariant.optionDetails?.sku && (
                                                      <span className="text-xs text-gray-500 bg-white px-1.5 py-0.5 rounded">
                                                        SKU: {subSubVariant.optionDetails.sku}
                                                      </span>
                                                    )}
                                                  </div>
                                                ),
                                              )}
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
                        {item.addons && item.addons.length > 0 && (
                          <div className="text-xs">
                            <p className="font-medium text-gray-700 mb-1">Add-ons:</p>
                            {item.addons.map((addon, idx) => (
                              <div key={idx} className="ml-2 flex items-center gap-2">
                                <span className="bg-purple-100 px-2 py-1 rounded">
                                  {addon.optionLabel}
                                </span>
                                {addon.quantity > 1 && (
                                  <span className="text-gray-500">x{addon.quantity}</span>
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      <p className="font-medium">Qty: {item.quantity}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold">
                      Rs. {(item.price * item.quantity).toLocaleString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t pt-4 space-y-2">
              <div className="flex justify-between">
                <span>Subtotal:</span>
                <span>Rs. {getTotalPrice().toLocaleString()}</span>
              </div>
              
              {/* Coupon Section */}
              <div className="flex justify-between items-center">
                <span>Coupon:</span>
                <CouponDialog 
                  cartItems={cartItems}
                  totalAmount={getTotalPrice()}
                  onCouponApplied={handleCouponApplied}
                />
              </div>
              
              {/* Show applied coupon discount */}
              {appliedCoupon && discountAmount > 0 && (
                <div className="flex justify-between text-green-600">
                  <span>Discount ({appliedCoupon.coupon.code}):</span>
                  <span>-Rs. {discountAmount.toLocaleString()}</span>
                </div>
              )}
              
              <div className="flex justify-between">
                <span>Shipping:</span>
                <span>Free</span>
              </div>
              <div className="flex justify-between font-bold text-lg border-t pt-2">
                <span>Total:</span>
                <span className="text-[var(--color-logo)]">Rs. {getFinalTotal().toLocaleString()}</span>
              </div>
            </div>

            <Button
              onClick={handlePayNow}
              className="w-full mt-6 bg-[var(--color-logo)] text-white hover:bg-(--color-logo)/90 py-3"
              disabled={!validateForm()}
            >
              Pay Now
            </Button>
          </div>
        </div>

        {/* Payment Dialog */}
        <ScrollArea className="h-[30vh] z-[100000] relative">
          <Dialog open={showPaymentDialog} onOpenChange={setShowPaymentDialog}>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Choose Payment Method</DialogTitle>
                <DialogDescription>
                  Select a method and follow the instructions below.
                </DialogDescription>
              </DialogHeader>

              {/* Payment Method Select */}
              <div className="space-y-3">
                <label className="text-sm font-medium">Payment Method</label>
                <Select
                  value={paymentMethod}
                  onValueChange={(v: 'easypaisa' | 'bank') => setPaymentMethod(v)}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select a method" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="easypaisa">Easypaisa</SelectItem>
                    <SelectItem value="bank">Bank Transfer</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Method Details */}
              {paymentMethod === 'easypaisa' ? (
                <div className="mt-4 p-4 border border-gray-200 rounded-lg bg-gray-50">
                  <h3 className="font-semibold text-gray-900 mb-2">EasyPaisa Details</h3>
                  <div className="text-sm text-gray-700 space-y-1">
                    <p>
                      <span className="font-medium">Number:</span>{' '}
                      {formatPhoneNumber(process.env.NEXT_PUBLIC_EASYPAISA || '')}
                    </p>
                    <p>
                      <span className="font-medium">Name:</span> Axion Lighting
                    </p>
                  </div>
                </div>
              ) : (
                <div className="mt-4 p-4 border border-gray-200 rounded-lg bg-gray-50">
                  <h3 className="font-semibold text-gray-900 mb-2">Bank Transfer Details</h3>
                  <div className="text-sm text-gray-700 space-y-1">
                    <p>
                      <span className='font-medium'>Name:</span><span>JAWARIYA FAROOQ</span>
                    </p>
                    <p>
                      <span className="font-medium">Bank:</span> Meezan Bank
                    </p>
                    <p>
                      <span className="font-medium">Account:</span>{' '}
                      {process.env.NEXT_PUBLIC_BANK_ACCOUNT}
                    </p>
                    <p>
                      <span className="font-medium">IABN:</span>PK42MEZN00
                      {process.env.NEXT_PUBLIC_BANK_ACCOUNT}
                    </p>
                  </div>
                </div>
              )}

              {/* Total */}
              <div className="mt-4 p-4 border border-gray-300 rounded-lg bg-white">
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-700">Subtotal:</span>
                    <span className="text-gray-900">Rs. {getTotalPrice().toLocaleString()}</span>
                  </div>
                  
                  {appliedCoupon && discountAmount > 0 && (
                    <div className="flex justify-between items-center text-green-600">
                      <span>Discount ({appliedCoupon.coupon.code}):</span>
                      <span>-Rs. {discountAmount.toLocaleString()}</span>
                    </div>
                  )}
                  
                  <div className="flex justify-between items-center border-t pt-2">
                    <span className="font-semibold text-gray-900">Total Amount</span>
                    <span className="text-lg font-bold text-gray-900">
                      Rs. {getFinalTotal().toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>

              {/* WhatsApp Confirmation Message */}
              <div className="mt-4 p-4 border border-gray-200 rounded-lg bg-gray-50">
                <p className="text-sm text-gray-700 leading-relaxed">
                  <span className="font-medium">Important:</span> We will confirm your order after
                  you send the receipt of payment to our WhatsApp number which is{' '}
                  <span className="font-semibold">{process.env.NEXT_PUBLIC_WHATSAPP}</span>
                </p>
              </div>

              {/* Actions */}
              <div className="flex gap-3 mt-6">
                <Button
                  variant="outline"
                  onClick={() => setShowPaymentDialog(false)}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handlePaymentConfirm}
                  className="flex-1 bg-(--color-logo) hover:bg-(--color-logo)/90"
                >
                  I Have Paid
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </ScrollArea>
      </div>
    </div>
  );
};

export default OrderGeneratePage;
