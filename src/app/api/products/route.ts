import { listCatalogProducts } from '@/features/catalog/server/products';
import type { SimpleVariant } from '@/features/catalog/server/productInput';
import { sanitizeRichTextField } from '@/lib/sanitizeRichText';
import { requireAdmin } from '@/lib/adminAuth';
import { NextRequest, NextResponse } from 'next/server';
import { Types } from 'mongoose';
import dbConnect from '@/lib/db';
import Product from '@/models/Products';
import Category from '@/models/Category';

export async function GET(request: NextRequest) {
  const { body, status } = await listCatalogProducts(new URL(request.url).searchParams);
  return NextResponse.json(body, { status });
}

export async function POST(request: NextRequest) {
  const authError = await requireAdmin();
  if (authError) return authError;

  try {
    await dbConnect();
    const formData = await request.formData();

    // Handle category - find by name and get ObjectId
    const categoryName = formData.get('category') as string;
    let categoryId = null;

    if (categoryName && categoryName !== 'Create New Category...') {
      const category = await Category.findOne({ name: categoryName });
      if (category) {
        categoryId = category._id;
      } else {
        return NextResponse.json({ success: false, error: 'Category not found' }, { status: 400 });
      }
    }

    // Parse specifications
    const specificationsData = formData.get('specifications');
    let specifications = [];
    if (specificationsData) {
      try {
        specifications = JSON.parse(specificationsData as string);
      } catch (error) {
        console.error('Error parsing specifications:', error);
      }
    }

    // Parse shipping data
    const shippingData = formData.get('shipping');
    let shipping = {};
    if (shippingData) {
      try {
        shipping = JSON.parse(shippingData as string);
      } catch (error) {
        console.error('Error parsing shipping data:', error);
      }
    }

    // Parse variants
    const variantsData = formData.get('variants');
    let variants = [];
    if (variantsData) {
      try {
        variants = JSON.parse(variantsData as string);
      } catch (error) {
        console.error('Error parsing variants:', error);
      }
    }

    // Parse subcategories (as JSON array of strings or multiple fields)
    let subcategories: string[] = [];
    const subcatsData = formData.get('subcategories');
    if (subcatsData) {
      try {
        const parsed = JSON.parse(subcatsData as string);
        if (Array.isArray(parsed)) subcategories = parsed.filter(Boolean);
      } catch {
        // If not JSON, collect all fields named 'subcategories'
        subcategories = formData.getAll('subcategories').map(String).filter(Boolean);
      }
    }

    // Parse addons (enhanced system)
    const addonsData = formData.get('addons');
    let addons = [];
    if (addonsData) {
      try {
        addons = JSON.parse(addonsData as string);
      } catch (error) {
        console.error('Error parsing addons:', error);
      }
    }

    // Convert variant and option string IDs to MongoDB ObjectIds and handle sub-variants
    const processedVariants = (variants as SimpleVariant[]).map((variant) => ({
      ...variant,
      _id: new Types.ObjectId(), // Generate new ObjectId for the variant
      options: variant.options.map((option) => ({
        ...option,
        _id: new Types.ObjectId(), // Generate new ObjectId for each option
        // Ensure customProperties is properly handled
        customProperties: option.customProperties || {},
        // Generate SKU if not provided
        sku:
          option.sku ||
          `${formData.get('slug')}-${variant.name}-${option.value}`
            .toUpperCase()
            .replace(/[^A-Z0-9-]/g, '-'),
        // Process sub-variants if they exist (up to 3 levels)
        subVariants: option.subVariants
          ? option.subVariants.map((subVariant) => ({
              ...subVariant,
              _id: new Types.ObjectId(), // Generate new ObjectId for sub-variant
              options: subVariant.options.map((subOption) => ({
                ...subOption,
                _id: new Types.ObjectId(), // Generate new ObjectId for sub-option
                customProperties: subOption.customProperties || {},
                sku:
                  subOption.sku ||
                  `${formData.get('slug')}-${variant.name}-${option.value}-${subVariant.name}-${subOption.value}`
                    .toUpperCase()
                    .replace(/[^A-Z0-9-]/g, '-'),
                // Process sub-sub-variants if they exist
                subSubVariants: subOption.subSubVariants
                  ? subOption.subSubVariants.map((subSubVariant) => ({
                      ...subSubVariant,
                      _id: new Types.ObjectId(), // Generate new ObjectId for sub-sub-variant
                      options: subSubVariant.options.map((subSubOption) => ({
                        ...subSubOption,
                        _id: new Types.ObjectId(), // Generate new ObjectId for sub-sub-option
                        customProperties: subSubOption.customProperties || {},
                        sku:
                          subSubOption.sku ||
                          `${formData.get('slug')}-${variant.name}-${option.value}-${subVariant.name}-${subOption.value}-${subSubVariant.name}-${subSubOption.value}`
                            .toUpperCase()
                            .replace(/[^A-Z0-9-]/g, '-'),
                      })),
                    }))
                  : undefined,
              })),
            }))
          : undefined,
      })),
    }));

    // Extract and process meta fields
    const metaTitleRaw = formData.get('metaTitle');
    const metaDescriptionRaw = formData.get('metaDescription');
    const metaKeywordsRaw = formData.get('metaKeywords');
    
    const metaTitle = metaTitleRaw && typeof metaTitleRaw === 'string' && metaTitleRaw.trim() !== '' 
      ? metaTitleRaw.trim() 
      : undefined;
    const metaDescription = metaDescriptionRaw && typeof metaDescriptionRaw === 'string' && metaDescriptionRaw.trim() !== '' 
      ? metaDescriptionRaw.trim() 
      : undefined;
    const metaKeywords = metaKeywordsRaw && typeof metaKeywordsRaw === 'string' && metaKeywordsRaw.trim() !== '' 
      ? metaKeywordsRaw.trim() 
      : undefined;

    const productData = {
      name: formData.get('name'),
      slug: formData.get('slug'),
      price: Number(formData.get('price')),
      description: sanitizeRichTextField(formData.get('description')),
      category: categoryId,
      // Removed stock field - now handled at variant level
      featured: formData.get('featured') === 'true',
      rating: formData.get('rating') ? Number(formData.get('rating')) : 0,
      numReviews: formData.get('numReviews') ? Number(formData.get('numReviews')) : 0,
      // SEO Meta fields (optional)
      metaTitle,
      metaDescription,
      metaKeywords,
      images: formData.getAll('images'),
      video: formData.get('video') || undefined,
      colors: formData.getAll('colors'),
      sizes: formData.getAll('sizes'),
      variants: processedVariants,
      addons,
      specifications: specifications,
      shipping: shipping,
      subcategories,
    };

    const product = await Product.create(productData);

    return NextResponse.json({
      success: true,
      data: product.toObject(),
    });
  } catch (error) {
    console.error('Error creating product:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create product' },
      { status: 500 },
    );
  }
}
