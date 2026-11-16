import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import dbConnect from '@/lib/db';
import Category from '@/models/Category';
import Product from '@/models/Products';
import Sale from '@/models/Sale';
import Coupon from '@/models/Coupon';
import { requireAdmin } from '@/lib/adminAuth';

// GET single category by ID or slug
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect();
    const { id } = await params;

    const category =
      (await Category.findById(id).catch(() => null)) ||
      (await Category.findOne({ slug: id }));

    if (!category) {
      return NextResponse.json(
        { success: false, error: 'Category not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: category.toObject() });
  } catch (error) {
    console.error('Error fetching category:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch category' },
      { status: 500 }
    );
  }
}

// UPDATE category — safe partial $set + subcategory cascade
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const authError = await requireAdmin(request);
  if (authError) return authError;

  try {
    await dbConnect();
    const { id } = await params;
    const body = await request.json();

    // Fetch existing category so we can diff subcategories
    const existing = await Category.findById(id);
    if (!existing) {
      return NextResponse.json(
        { success: false, error: 'Category not found' },
        { status: 404 }
      );
    }

    // Build $set with only fields explicitly sent
    const $set: Record<string, unknown> = {};

    if (body.name !== undefined) {
      const name = String(body.name).trim();
      if (!name) {
        return NextResponse.json(
          { success: false, error: 'Name cannot be empty' },
          { status: 400 }
        );
      }
      $set.name = name;
      if (body.slug === undefined) {
        $set.slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
      }
    }

    if (body.slug !== undefined) {
      const slug = String(body.slug).trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
      if (slug) $set.slug = slug;
    }

    if (body.description !== undefined) $set.description = body.description || '';
    if (body.image !== undefined) $set.image = body.image || null;

    // Subcategory diff — find removed ones and cascade to products
    let removedSubcategories: string[] = [];
    if (body.subcategories !== undefined) {
      const newSubs: string[] = Array.isArray(body.subcategories)
        ? body.subcategories.filter((s: unknown) => typeof s === 'string' && s.trim())
        : [];

      const oldSubs: string[] = existing.subcategories || [];

      // Which subcategories were removed?
      removedSubcategories = oldSubs.filter((s) => !newSubs.includes(s));

      $set.subcategories = newSubs;
    }

    // Handle subcategory renames — { from: string, to: string }[]
    // These are applied to both the category list and all products
    const renames: { from: string; to: string }[] = [];
    if (Array.isArray(body.renamedSubcategories)) {
      for (const item of body.renamedSubcategories) {
        const from = typeof item.from === 'string' ? item.from.trim() : '';
        const to = typeof item.to === 'string' ? item.to.trim() : '';
        if (from && to && from !== to) {
          renames.push({ from, to });
        }
      }
    }

    // Exclude renamed 'from' values from removedSubcategories —
    // they are handled by the rename cascade below, not by $pull
    const renamedFromSet = new Set(renames.map(r => r.from));
    const cascadeRemovals = removedSubcategories.filter(s => !renamedFromSet.has(s));

    // SEO fields
    if (body.metaTitle !== undefined) $set.metaTitle = body.metaTitle?.trim() || undefined;
    if (body.metaDescription !== undefined) $set.metaDescription = body.metaDescription?.trim() || undefined;
    if (body.metaKeywords !== undefined) $set.metaKeywords = body.metaKeywords?.trim() || undefined;

    if (Object.keys($set).length === 0) {
      return NextResponse.json(
        { success: false, error: 'No fields provided to update' },
        { status: 400 }
      );
    }

    // Run category update
    const category = await Category.findByIdAndUpdate(
      id,
      { $set },
      { new: true, runValidators: true }
    );

    if (!category) {
      return NextResponse.json(
        { success: false, error: 'Category not found' },
        { status: 404 }
      );
    }

    // Cascade: remove deleted subcategory strings from all products
    if (cascadeRemovals.length > 0) {
      await Product.updateMany(
        { subcategories: { $in: cascadeRemovals } },
        { $pull: { subcategories: { $in: cascadeRemovals } } }
      );
    }

    // Cascade: rename subcategory strings in all products
    // Uses positional $ operator to update the matched array element in-place
    for (const { from, to } of renames) {
      await Product.updateMany(
        { subcategories: from },
        { $set: { 'subcategories.$': to } }
      );
    }

    // Cascade: if slug changed, update Sale and Coupon records that reference the old slug
    const oldSlug = existing.slug as string;
    const newSlug = category.slug as string;
    if (oldSlug && newSlug && oldSlug !== newSlug) {
      await Sale.updateMany(
        { categorySlugs: oldSlug },
        { $set: { 'categorySlugs.$': newSlug } }
      );
      await Coupon.updateMany(
        { categories: oldSlug },
        { $set: { 'categories.$': newSlug } }
      );
    }

    // Bust ISR cache — revalidate both old slug (before rename) and new slug
    revalidatePath(`/category/${existing.slug}`); // old slug
    revalidatePath(`/category/${category.slug}`); // new slug (may be same if unchanged)
    revalidatePath('/category');
    revalidatePath('/products');

    return NextResponse.json({
      success: true,
      data: category.toObject(),
      cascaded: cascadeRemovals.length > 0 || renames.length > 0
        ? {
            removedSubcategories: cascadeRemovals.length > 0 ? cascadeRemovals : undefined,
            renamedSubcategories: renames.length > 0 ? renames : undefined,
            message: [
              cascadeRemovals.length > 0 ? `Removed from products: ${cascadeRemovals.join(', ')}` : '',
              renames.length > 0 ? `Renamed in products: ${renames.map(r => `${r.from} → ${r.to}`).join(', ')}` : '',
            ].filter(Boolean).join(' | '),
          }
        : null,
    });
  } catch (error) {
    console.error('Error updating category:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update category' },
      { status: 500 }
    );
  }
}

// DELETE category — warns by default, force=true cascades to products
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const authError = await requireAdmin(request);
  if (authError) return authError;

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

    const productsCount = await Product.countDocuments({ category: id });

    // Parse force flag from query string or body
    const url = new URL(request.url);
    let force = url.searchParams.get('force') === 'true';
    if (!force) {
      try {
        const body = await request.json().catch(() => ({}));
        force = body?.force === true;
      } catch {}
    }

    if (productsCount > 0 && !force) {
      // Return warning — let frontend ask for confirmation
      return NextResponse.json(
        {
          success: false,
          requiresForce: true,
          productsCount,
          error: `${productsCount} product(s) use this category. Pass force=true to delete anyway.`,
        },
        { status: 409 }
      );
    }

    if (productsCount > 0 && force) {
      // Cascade: clear category + subcategories on all affected products
      const categorySubcategories: string[] = category.subcategories || [];
      await Product.updateMany(
        { category: id },
        {
          $unset: { category: '' },
          ...(categorySubcategories.length > 0
            ? { $pull: { subcategories: { $in: categorySubcategories } } }
            : {}),
        }
      );
    }

    // Always clean up Sale and Coupon references regardless of force
    const slugToRemove = category.slug as string;
    if (slugToRemove) {
      await Sale.updateMany(
        { categorySlugs: slugToRemove },
        { $pull: { categorySlugs: slugToRemove } }
      );
      await Coupon.updateMany(
        { categories: slugToRemove },
        { $pull: { categories: slugToRemove } }
      );
    }

    await Category.findByIdAndDelete(id);

    revalidatePath('/category');
    revalidatePath('/products');

    return NextResponse.json({
      success: true,
      message: productsCount > 0
        ? `Category deleted. ${productsCount} product(s) had their category and subcategories cleared.`
        : 'Category deleted successfully.',
    });
  } catch (error) {
    console.error('Error deleting category:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete category' },
      { status: 500 }
    );
  }
}
