import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/adminAuth';
import dbConnect from '@/lib/db';
import { inventoryProjection } from '@/lib/inventoryEntries';
import Product from '@/models/Products';
import Category from '@/models/Category';

export async function GET(request: Request) {
  const authError = await requireAdmin();
  if (authError) return authError;

  try {
    await dbConnect();
    const inventory = new URL(request.url).searchParams.get('inventory') === 'true';
    const products = await Product.find({}, {
      name: 1, slug: 1, price: 1, category: 1, images: { $slice: 1 }, variants: 1,
      ...(inventory ? { ...inventoryProjection, featured: 1 } : {}),
    }).sort({ createdAt: -1, _id: -1 })
      .populate({ path: 'category', model: Category, select: 'name slug' })
      .lean();
    return NextResponse.json({ success: true, data: products });
  } catch (error) {
    console.error('Dashboard products unavailable', error);
    return NextResponse.json({ success: false, error: 'Products unavailable' }, { status: 500 });
  }
}
