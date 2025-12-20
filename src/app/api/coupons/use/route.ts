export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Coupon from '@/models/Coupon';

// POST /api/coupons/use - Mark coupon as used (increment usage count)
export async function POST(request: NextRequest) {
  try {
    await dbConnect();

    const body = await request.json();
    const { couponId } = body;

    if (!couponId) {
      return NextResponse.json({ 
        success: false, 
        error: 'Coupon ID is required' 
      }, { status: 400 });
    }

    // Increment the usage count
    const updatedCoupon = await Coupon.findByIdAndUpdate(
      couponId,
      { $inc: { usedCount: 1 } },
      { new: true }
    );

    if (!updatedCoupon) {
      return NextResponse.json({ 
        success: false, 
        error: 'Coupon not found' 
      }, { status: 404 });
    }

    return NextResponse.json({ 
      success: true, 
      data: updatedCoupon,
      message: 'Coupon usage recorded successfully'
    });

  } catch (error) {
    console.error('Error recording coupon usage:', error);
    return NextResponse.json({ 
      success: false, 
      error: 'Failed to record coupon usage' 
    }, { status: 500 });
  }
}