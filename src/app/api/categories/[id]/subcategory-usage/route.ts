import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Category from '@/models/Category';
import Product from '@/models/Products';

// GET /api/categories/[id]/subcategory-usage
// Returns how many products use each subcategory of a category.
// Used by the edit form to warn before removing a subcategory.
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect();
    const { id } = await params;

    const category = await Category.findById(id);
    if (!category) {
      return NextResponse.json(
        { success: false, error: 'Category not found' },
        { status: 404 }
      );
    }

    const subcategories: string[] = category.subcategories || [];
    if (subcategories.length === 0) {
      return NextResponse.json({ success: true, data: {} });
    }

    // Count products per subcategory string
    const counts = await Product.aggregate([
      { $match: { subcategories: { $in: subcategories } } },
      { $unwind: '$subcategories' },
      { $match: { subcategories: { $in: subcategories } } },
      { $group: { _id: '$subcategories', count: { $sum: 1 } } },
    ]);

    // Map to { "Downlights": 5, "Spotlights": 3 }
    const usageMap: Record<string, number> = {};
    subcategories.forEach((s) => (usageMap[s] = 0));
    counts.forEach((c) => { usageMap[c._id] = c.count; });

    return NextResponse.json({ success: true, data: usageMap });
  } catch (error) {
    console.error('Error fetching subcategory usage:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch subcategory usage' },
      { status: 500 }
    );
  }
}
