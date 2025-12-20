export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Coupon from '@/models/Coupon';

// POST /api/coupons/validate - Validate coupon code
export async function POST(request: NextRequest) {
  try {
    await dbConnect();

    const body = await request.json();
    const { code, cartItems = [], totalAmount = 0 } = body;

    if (!code || typeof code !== 'string') {
      return NextResponse.json({ 
        success: false, 
        error: 'Coupon code is required' 
      }, { status: 400 });
    }

    // Find the coupon
    const coupon = await Coupon.findOne({ 
      code: code.toUpperCase(),
      isActive: true 
    });

    if (!coupon) {
      return NextResponse.json({ 
        success: false, 
        error: 'Invalid coupon code' 
      }, { status: 404 });
    }

    // Check if expired
    if (new Date() > coupon.expiresAt) {
      return NextResponse.json({ 
        success: false, 
        error: 'This coupon has expired' 
      }, { status: 400 });
    }

    // Check usage limit
    if (coupon.usedCount >= coupon.usageLimit) {
      return NextResponse.json({ 
        success: false, 
        error: 'This coupon has reached its usage limit' 
      }, { status: 400 });
    }

    // Check application type constraints
    let isApplicable = true;
    let applicableItems = [];

    if (coupon.applicationType === 'categories') {
      // Check if any cart item belongs to the specified categories
      applicableItems = cartItems.filter((item: any) => {
        const itemCategory = typeof item.category === 'string' 
          ? item.category 
          : item.category?.slug || '';
        return coupon.categories.includes(itemCategory);
      });

      if (applicableItems.length === 0) {
        return NextResponse.json({ 
          success: false, 
          error: 'This coupon is not applicable to items in your cart' 
        }, { status: 400 });
      }
    } else if (coupon.applicationType === 'products') {
      // Check if any cart item is in the specified products
      applicableItems = cartItems.filter((item: any) => 
        coupon.products.includes(item._id || item.id)
      );

      if (applicableItems.length === 0) {
        return NextResponse.json({ 
          success: false, 
          error: 'This coupon is not applicable to items in your cart' 
        }, { status: 400 });
      }
    } else {
      // 'all' type - applicable to all items
      applicableItems = cartItems;
    }

    // Calculate discount
    let discountAmount = 0;
    if (coupon.discountType === 'percentage') {
      if (coupon.applicationType === 'all') {
        discountAmount = (totalAmount * coupon.discountPercent) / 100;
      } else {
        // Calculate discount only on applicable items
        const applicableAmount = applicableItems.reduce((sum: number, item: any) => {
          return sum + (item.price * item.quantity);
        }, 0);
        discountAmount = (applicableAmount * coupon.discountPercent) / 100;
      }
    } else {
      // Fixed discount
      discountAmount = Math.min(coupon.discountValue, totalAmount);
    }

    // Round to 2 decimal places
    discountAmount = Math.round(discountAmount * 100) / 100;

    return NextResponse.json({ 
      success: true, 
      data: {
        coupon: {
          _id: coupon._id,
          code: coupon.code,
          discountPercent: coupon.discountPercent,
          discountType: coupon.discountType,
          applicationType: coupon.applicationType
        },
        discountAmount,
        applicableItems: applicableItems.length,
        message: `Coupon applied! You saved Rs. ${discountAmount.toLocaleString()}`
      }
    });

  } catch (error) {
    console.error('Error validating coupon:', error);
    return NextResponse.json({ 
      success: false, 
      error: 'Failed to validate coupon' 
    }, { status: 500 });
  }
}