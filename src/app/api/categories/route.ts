import { listCatalogCategories } from '@/features/catalog/server/categories';
import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import dbConnect from '@/lib/db';
import Category from '@/models/Category';
import { requireAdmin } from '@/lib/adminAuth';

export async function GET() {
  try {
    return NextResponse.json(
      { success: true, data: await listCatalogCategories() },
      { headers: { 'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300' } },
    );
  } catch (error) {
    console.error('Error fetching categories:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch categories' },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
  const authError = await requireAdmin();
  if (authError) return authError;

  try {
    await dbConnect();
    const body = await request.json();

    if (!body.name?.trim()) {
      return NextResponse.json(
        { success: false, error: 'Category name is required' },
        { status: 400 }
      );
    }

    const slug = body.slug?.trim() ||
      body.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

    const categoryData = {
      name: body.name.trim(),
      slug,
      description: body.description || '',
      image: body.image || null,
      subcategories: Array.isArray(body.subcategories) ? body.subcategories.filter(Boolean) : [],
      ...(body.metaTitle?.trim() && { metaTitle: body.metaTitle.trim() }),
      ...(body.metaDescription?.trim() && { metaDescription: body.metaDescription.trim() }),
      ...(body.metaKeywords?.trim() && { metaKeywords: body.metaKeywords.trim() }),
    };

    const category = await Category.create(categoryData);

    revalidatePath('/category');
    revalidatePath('/products');

    return NextResponse.json({
      success: true,
      data: category.toObject(),
    });
  } catch (error) {
    console.error('Error creating category:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create category' },
      { status: 500 },
    );
  }
}
