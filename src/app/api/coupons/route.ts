export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Coupon from '@/models/Coupon';
import { auth } from '@/lib/auth';

// GET /api/coupons - Get all coupons (admin only)
export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    
    if (!session?.user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const isAdmin = session.user.isAdmin || session.user.role === 'admin' || session.user.role === 'dev admin';
    if (!isAdmin) {
      return NextResponse.json({ success: false, error: 'Admin access required' }, { status: 403 });
    }

    await dbConnect();
    
    const coupons = await Coupon.find({})
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({ success: true, data: coupons });
  } catch (error) {
    console.error('Error fetching coupons:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch coupons' }, { status: 500 });
  }
}

// POST /api/coupons - Create new coupon (admin only)
export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    
    if (!session?.user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const isAdmin = session.user.isAdmin || session.user.role === 'admin' || session.user.role === 'dev admin';
    if (!isAdmin) {
      return NextResponse.json({ success: false, error: 'Admin access required' }, { status: 403 });
    }

    await dbConnect();

    const body = await request.json();
    const {
      code,
      discountPercent,
      discountType = 'percentage',
      applicationType = 'all',
      categories = [],
      products = [],
      expiresAt,
      usageLimit = 1
    } = body;

    // Validation
    if (!code || typeof code !== 'string' || code.trim().length < 3) {
      return NextResponse.json({ success: false, error: 'Coupon code must be at least 3 characters' }, { status: 400 });
    }

    if (!discountPercent || discountPercent < 1 || discountPercent > 100) {
      return NextResponse.json({ success: false, error: 'Discount percent must be between 1 and 100' }, { status: 400 });
    }

    if (!expiresAt || new Date(expiresAt) <= new Date()) {
      return NextResponse.json({ success: false, error: 'Expiry date must be in the future' }, { status: 400 });
    }

    if (usageLimit < 1) {
      return NextResponse.json({ success: false, error: 'Usage limit must be at least 1' }, { status: 400 });
    }

    // Check if coupon code already exists
    const existingCoupon = await Coupon.findOne({ code: code.toUpperCase() });
    if (existingCoupon) {
      return NextResponse.json({ success: false, error: 'Coupon code already exists' }, { status: 400 });
    }

    // Validate application type constraints
    if (applicationType === 'categories' && (!categories || categories.length === 0)) {
      return NextResponse.json({ success: false, error: 'Categories must be selected for category-specific coupons' }, { status: 400 });
    }

    if (applicationType === 'products' && (!products || products.length === 0)) {
      return NextResponse.json({ success: false, error: 'Products must be selected for product-specific coupons' }, { status: 400 });
    }

    const coupon = await Coupon.create({
      code: code.toUpperCase(),
      discountPercent,
      discountType,
      discountValue: discountPercent, // For percentage type, value equals percent
      applicationType,
      categories: applicationType === 'categories' ? categories : [],
      products: applicationType === 'products' ? products : [],
      expiresAt: new Date(expiresAt),
      usageLimit,
      isActive: true
    });

    return NextResponse.json({ success: true, data: coupon });
  } catch (error) {
    console.error('Error creating coupon:', error);
    return NextResponse.json({ success: false, error: 'Failed to create coupon' }, { status: 500 });
  }
}

// PUT /api/coupons - Update coupon (admin only)
export async function PUT(request: NextRequest) {
  try {
    const session = await auth();
    
    if (!session?.user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const isAdmin = session.user.isAdmin || session.user.role === 'admin' || session.user.role === 'dev admin';
    if (!isAdmin) {
      return NextResponse.json({ success: false, error: 'Admin access required' }, { status: 403 });
    }

    await dbConnect();

    const body = await request.json();
    const { _id, ...updateData } = body;

    if (!_id) {
      return NextResponse.json({ success: false, error: 'Coupon ID is required' }, { status: 400 });
    }

    const updatedCoupon = await Coupon.findByIdAndUpdate(_id, updateData, { new: true });

    if (!updatedCoupon) {
      return NextResponse.json({ success: false, error: 'Coupon not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: updatedCoupon });
  } catch (error) {
    console.error('Error updating coupon:', error);
    return NextResponse.json({ success: false, error: 'Failed to update coupon' }, { status: 500 });
  }
}

// DELETE /api/coupons - Delete coupon (admin only)
export async function DELETE(request: NextRequest) {
  try {
    const session = await auth();
    
    if (!session?.user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const isAdmin = session.user.isAdmin || session.user.role === 'admin' || session.user.role === 'dev admin';
    if (!isAdmin) {
      return NextResponse.json({ success: false, error: 'Admin access required' }, { status: 403 });
    }

    await dbConnect();

    const body = await request.json();
    const { _id } = body;

    if (!_id) {
      return NextResponse.json({ success: false, error: 'Coupon ID is required' }, { status: 400 });
    }

    const deletedCoupon = await Coupon.findByIdAndDelete(_id);

    if (!deletedCoupon) {
      return NextResponse.json({ success: false, error: 'Coupon not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, message: 'Coupon deleted successfully' });
  } catch (error) {
    console.error('Error deleting coupon:', error);
    return NextResponse.json({ success: false, error: 'Failed to delete coupon' }, { status: 500 });
  }
}