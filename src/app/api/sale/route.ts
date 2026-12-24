import { requireAdmin } from '@/lib/adminAuth';
import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import dbConnect from '@/lib/db';
import Sale from '@/models/Sale';

// GET /api/sale -> returns current active sale (if any)
export async function GET(request: NextRequest) {
  try {
    await dbConnect();
    const { searchParams } = new URL(request.url);
    const mode = searchParams.get('mode');
    const now = new Date();

    if (mode === 'all') {
      const query = Sale.find({ active: true, endsAt: { $gt: now } }).sort({ createdAt: -1 });
      if (searchParams.get('view') === 'summary') {
        query.select('name active endsAt discountPercent productIds categorySlugs');
      }
      const sales = await query.lean();
      return NextResponse.json(
        { success: true, data: sales },
        { headers: { 'Cache-Control': 'public, s-maxage=30, stale-while-revalidate=120' } },
      );
    }

    const sale = await Sale.findOne({ active: true, endsAt: { $gt: now } })
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json(
      { success: true, data: sale || null },
      { headers: { 'Cache-Control': 'public, s-maxage=30, stale-while-revalidate=120' } },
    );
  } catch (error) {
    console.error('Error fetching sale:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch sale' }, { status: 500 });
  }
}

// POST /api/sale -> create/update active sale (admin only)
export async function POST(request: NextRequest) {
  const authError = await requireAdmin();
  if (authError) return authError;

  try {
    await dbConnect();
    let body: unknown = null;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ success: false, error: 'Invalid JSON body' }, { status: 400 });
    }
    const { name, categorySlugs, productIds, endsAt, discountPercent } = (body || {}) as { name?: string; categorySlugs?: string[]; productIds?: string[]; endsAt?: string; discountPercent?: number };

    const saleName = typeof name === 'string' ? name.trim() : '';
    if (!saleName) {
      return NextResponse.json({ success: false, error: 'Sale name is required' }, { status: 400 });
    }

    const catList = Array.isArray(categorySlugs) ? categorySlugs.filter(Boolean) : [];
    const prodList = Array.isArray(productIds) ? productIds.filter(Boolean) : [];
    if (catList.length === 0 && prodList.length === 0) {
      return NextResponse.json({ success: false, error: 'Provide at least one categorySlug or productId' }, { status: 400 });
    }
    const ends = new Date(endsAt || '');
    if (isNaN(ends.getTime())) {
      return NextResponse.json({ success: false, error: 'Invalid endsAt datetime' }, { status: 400 });
    }

    // Allow multiple active sales - removed deactivation logic
    const pct = typeof discountPercent === 'number' && discountPercent >= 0 ? Math.min(95, Math.max(0, Math.round(discountPercent))) : 0;
    console.log('Creating sale with discountPercent:', pct); // Debug log
    const created = await Sale.create({ name: saleName, categorySlugs: catList, productIds: prodList, endsAt: ends, discountPercent: pct, active: true });
    if (prodList.length > 0 || saleName) {
      try {
        const setDoc: Record<string, string[] | string> = {};
        if (prodList.length > 0) setDoc.productIds = prodList;
        if (saleName) setDoc.name = saleName;
        await Sale.updateOne({ _id: created._id }, { $set: setDoc }, { strict: false });
      } catch (e) {
        console.warn('Warning: failed to set fields via updateOne', e);
      }
    }

    const saved = await Sale.findById(created._id).lean();

    revalidatePath('/');
    revalidatePath('/sale');

    return NextResponse.json({ success: true, data: saved || created.toObject() });
  } catch (error) {
    console.error('Error creating sale:', error);
    return NextResponse.json({ success: false, error: 'Failed to create sale' }, { status: 500 });
  }
}

// PUT /api/sale -> update existing sale (admin only)
export async function PUT(request: NextRequest) {
  const authError = await requireAdmin();
  if (authError) return authError;

  try {
    await dbConnect();
    let body: unknown = null;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ success: false, error: 'Invalid JSON body' }, { status: 400 });
    }
    const { _id, name, categorySlugs, productIds, endsAt, discountPercent, active } = (body || {}) as { 
      _id?: string; 
      name?: string; 
      categorySlugs?: string[]; 
      productIds?: string[]; 
      endsAt?: string; 
      discountPercent?: number;
      active?: boolean;
    };

    if (!_id) {
      return NextResponse.json({ success: false, error: 'Sale ID is required' }, { status: 400 });
    }

    const saleName = typeof name === 'string' ? name.trim() : '';
    if (!saleName) {
      return NextResponse.json({ success: false, error: 'Sale name is required' }, { status: 400 });
    }

    const catList = Array.isArray(categorySlugs) ? categorySlugs.filter(Boolean) : [];
    const prodList = Array.isArray(productIds) ? productIds.filter(Boolean) : [];
    if (catList.length === 0 && prodList.length === 0) {
      return NextResponse.json({ success: false, error: 'Provide at least one categorySlug or productId' }, { status: 400 });
    }

    const ends = new Date(endsAt || '');
    if (isNaN(ends.getTime())) {
      return NextResponse.json({ success: false, error: 'Invalid endsAt datetime' }, { status: 400 });
    }

    const pct = typeof discountPercent === 'number' && discountPercent >= 0 ? Math.min(95, Math.max(0, Math.round(discountPercent))) : 0;
    const isActive = typeof active === 'boolean' ? active : true;

    // Allow multiple active sales - removed deactivation logic

    const updated = await Sale.findByIdAndUpdate(
      _id,
      {
        name: saleName,
        categorySlugs: catList,
        productIds: prodList,
        endsAt: ends,
        discountPercent: pct,
        active: isActive
      },
      { new: true, lean: true }
    );

    if (!updated) {
      return NextResponse.json({ success: false, error: 'Sale not found' }, { status: 404 });
    }

    revalidatePath('/');
    revalidatePath('/sale');

    return NextResponse.json({ success: true, data: updated });
  } catch (error) {
    console.error('Error updating sale:', error);
    return NextResponse.json({ success: false, error: 'Failed to update sale' }, { status: 500 });
  }
}

// DELETE /api/sale -> delete sale (admin only)
export async function DELETE(request: NextRequest) {
  const authError = await requireAdmin();
  if (authError) return authError;

  try {
    await dbConnect();
    let body: unknown = null;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ success: false, error: 'Invalid JSON body' }, { status: 400 });
    }
    
    const { _id } = (body || {}) as { _id?: string };

    if (!_id) {
      return NextResponse.json({ success: false, error: 'Sale ID is required' }, { status: 400 });
    }

    const deleted = await Sale.findByIdAndDelete(_id);

    if (!deleted) {
      return NextResponse.json({ success: false, error: 'Sale not found' }, { status: 404 });
    }

    revalidatePath('/');
    revalidatePath('/sale');

    return NextResponse.json({ success: true, message: 'Sale deleted successfully' });
  } catch (error) {
    console.error('Error deleting sale:', error);
    return NextResponse.json({ success: false, error: 'Failed to delete sale' }, { status: 500 });
  }
}
