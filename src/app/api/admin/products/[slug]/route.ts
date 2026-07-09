import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import dbConnect from '@/lib/db';
import Product from '@/models/Products';
import Category from '@/models/Category';
import { requireAdmin } from '@/lib/adminAuth';
import mongoose from 'mongoose';
const toObjectId = (id?: string) => (id && mongoose.Types.ObjectId.isValid(id) ? new mongoose.Types.ObjectId(id) : new mongoose.Types.ObjectId());
interface Specification {
  name: string;
  value: string;
}

interface ShippingDimensions {
  length?: number;
  width?: number;
  height?: number;
}

interface ShippingInfo {
  weight?: number;
  dimensions?: ShippingDimensions;
  freeShipping?: boolean;
  shippingCost?: number;
  estimatedDelivery?: string;
  returnPolicy?: string;
}

interface SubSubVariantOption {
  _id?: string;
  label: string;
  value: string;
  priceModifier?: number;
  stock?: number;
  image?: string;
  sku?: string;
  customProperties?: Record<string, unknown>;
  specifications?: Specification[];
}

interface SubSubVariant {
  _id?: string;
  name: string;
  type: 'color' | 'size' | 'text' | 'dropdown';
  required?: boolean;
  options: SubSubVariantOption[];
}

interface SubVariantOption {
  _id?: string;
  label: string;
  value: string;
  priceModifier?: number;
  stock?: number;
  image?: string;
  sku?: string;
  subSubVariants?: SubSubVariant[];
  customProperties?: Record<string, unknown>;
  specifications?: Specification[];
}

interface SubVariant {
  _id?: string;
  name: string;
  type: 'color' | 'size' | 'text' | 'dropdown';
  required?: boolean;
  options: SubVariantOption[];
}

interface VariantOption {
  _id?: string;
  label: string;
  value: string;
  priceModifier?: number;
  stock?: number;
  image?: string;
  sku?: string;
  subVariants?: SubVariant[];
  customProperties?: Record<string, unknown>;
  specifications?: Specification[];
}

interface Variant {
  _id?: string;
  name: string;
  type: 'color' | 'size' | 'text' | 'dropdown';
  required?: boolean;
  options: VariantOption[];
}

interface AddonOption {
  label: string;
  price: number;
  description?: string;
  image?: string;
}

interface Addon {
  name: string;
  description?: string;
  type: 'checkbox' | 'radio' | 'quantity';
  required?: boolean;
  maxQuantity?: number;
  options: AddonOption[];
}

interface ProductUpdateData {
  name: FormDataEntryValue | null;
  slug: FormDataEntryValue | null;
  price: number;
  description: FormDataEntryValue | null;
  category: string;
  // Removed stock field - now handled at variant level
  featured: boolean;
  rating: number;
  numReviews: number;
  // SEO Meta fields (optional)
  metaTitle?: string;
  metaDescription?: string;
  metaKeywords?: string;
  specifications: Specification[];
  shipping: ShippingInfo;
  images: string[];
  video?: string;
  colors: string[];
  variants?: Variant[];
  addons?: Addon[];
  sizes?: string[];
  subcategories?: string[];
}

export async function GET(request: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  // Check admin authorization
  const authError = await requireAdmin(request);
  if (authError) return authError;

  try {
    await dbConnect();
    const { slug } = await params;

    const product = await Product.findOne({ slug }).populate('category', 'name slug');

    if (!product) {
      return NextResponse.json({ success: false, error: 'Product not found' }, { status: 404 });
    }

    const productObj = product.toObject();
    
    console.log('=== GET PRODUCT DEBUG ===');
    console.log('Product meta fields:', {
      metaTitle: productObj.metaTitle,
      metaDescription: productObj.metaDescription,
      metaKeywords: productObj.metaKeywords
    });

    return NextResponse.json({
      success: true,
      data: productObj,
    });
  } catch (error) {
    console.error('Error fetching product:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch product' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  // Check admin authorization
  const authError = await requireAdmin(request);
  if (authError) return authError;

  try {
    await dbConnect();
    const { slug } = await params;
    const formData = await request.formData();

    // Handle category - find by name and get ObjectId
    const categoryName = formData.get('category') as string;
    let categoryId = null;

    if (categoryName && categoryName !== 'Create New Category...') {
      const category = await Category.findOne({ name: categoryName });
      if (category) {
        categoryId = category._id;
      }
    }

    // Parse specifications only if provided
    const specificationsData = formData.get('specifications');
    let specifications = undefined;
    if (specificationsData && typeof specificationsData === 'string' && specificationsData.trim() !== '') {
      try {
        specifications = JSON.parse(specificationsData);
      } catch (error) {
        console.error('Error parsing specifications:', error);
      }
    }

    // Parse shipping data only if provided
    const shippingData = formData.get('shipping');
    let shipping = undefined;
    if (shippingData && typeof shippingData === 'string' && shippingData.trim() !== '') {
      try {
        shipping = JSON.parse(shippingData);
      } catch (error) {
        console.error('Error parsing shipping data:', error);
      }
    }

    // Parse subcategories only if provided
    const subcategoriesData = [];
    let hasSubcategories = false;
    // Handle both array-style (subcategories[0], subcategories[1], etc.) and direct subcategories field
    for (const [key, value] of formData.entries()) {
      if (key === 'subcategories' || key.startsWith('subcategories[')) {
        if (typeof value === 'string' && value.trim() !== '') {
          subcategoriesData.push(value);
          hasSubcategories = true;
        }
      }
    }
    const subcategories = hasSubcategories ? subcategoriesData : undefined;

    // Parse variants and addons only if provided
    const variantsData = formData.get('variants');
    let variants = undefined;
    if (variantsData && typeof variantsData === 'string' && variantsData.trim() !== '') {
      try {
        variants = JSON.parse(variantsData);
      } catch (error) {
        console.error('Error parsing variants:', error);
      }
    }

    const addonsData = formData.get('addons');
    let addons = undefined;
    if (addonsData && typeof addonsData === 'string' && addonsData.trim() !== '') {
      try {
        addons = JSON.parse(addonsData);
      } catch (error) {
        console.error('Error parsing addons:', error);
      }
    }

    // Handle video field only if provided
    const videoUrl = formData.get('video');
    console.log('Video URL from formData:', videoUrl);
    const videoValue = videoUrl && typeof videoUrl === 'string' && videoUrl.trim() !== '' ? videoUrl : undefined;

    // Extract and process meta fields - only if provided
    const metaTitleRaw = formData.get('metaTitle');
    const metaDescriptionRaw = formData.get('metaDescription');
    const metaKeywordsRaw = formData.get('metaKeywords');
    
    console.log('=== META FIELDS DEBUG ===');
    console.log('Raw values from formData:', {
      metaTitleRaw,
      metaDescriptionRaw,
      metaKeywordsRaw
    });
    
    const metaTitle = metaTitleRaw && typeof metaTitleRaw === 'string' && metaTitleRaw.trim() !== '' 
      ? metaTitleRaw.trim() 
      : undefined;
    const metaDescription = metaDescriptionRaw && typeof metaDescriptionRaw === 'string' && metaDescriptionRaw.trim() !== '' 
      ? metaDescriptionRaw.trim() 
      : undefined;
    const metaKeywords = metaKeywordsRaw && typeof metaKeywordsRaw === 'string' && metaKeywordsRaw.trim() !== '' 
      ? metaKeywordsRaw.trim() 
      : undefined;
    
    console.log('Processed values:', {
      metaTitle,
      metaDescription,
      metaKeywords
    });

    // Get images only if provided (non-empty)
    const imagesArray = formData.getAll('images').filter((img): img is string => typeof img === 'string' && img.trim() !== '');
    const hasImages = imagesArray.length > 0;
    
    // Get colors only if provided
    const colorsArray = formData.getAll('colors').filter((c): c is string => typeof c === 'string' && c.trim() !== '');
    const hasColors = colorsArray.length > 0;
    
    // Get sizes only if provided  
    const sizesArray = formData.getAll('sizes').filter((s): s is string => typeof s === 'string' && s.trim() !== '');
    const hasSizes = sizesArray.length > 0;

    const updateData: ProductUpdateData = {
      name: formData.get('name'),
      slug: formData.get('slug'),
      price: Number(formData.get('price')),
      description: formData.get('description'),
      category: categoryId,
      // Removed stock field - now handled at variant level
      featured: formData.get('featured') === 'true',
      rating: formData.get('rating') ? Number(formData.get('rating')) : 0,
      numReviews: formData.get('numReviews') ? Number(formData.get('numReviews')) : 0,
      // SEO Meta fields (optional)
      metaTitle,
      metaDescription,
      metaKeywords,
      specifications: specifications,
      shipping: shipping,
      images: imagesArray,
      video: videoValue,
      colors: colorsArray,
      sizes: sizesArray,
      subcategories: subcategories,
    }

    // Process variants with sub-variants and proper ObjectIds
    const processedVariants = (variants || []).map((variant: Variant) => ({
      ...variant,
      _id: toObjectId(variant._id as string | undefined),
      options: variant.options.map((option: VariantOption) => ({
        ...option,
        _id: toObjectId(option._id as string | undefined),
        customProperties: option.customProperties || {},
        sku: option.sku || `${formData.get('slug')}-${variant.name}-${option.value}`.toUpperCase().replace(/[^A-Z0-9-]/g, '-'),
        subVariants: option.subVariants ? option.subVariants.map((subVariant: SubVariant) => ({
          ...subVariant,
          _id: toObjectId(subVariant._id as string | undefined),
          options: subVariant.options.map((subOption: SubVariantOption) => ({
            ...subOption,
            _id: toObjectId(subOption._id as string | undefined),
            customProperties: subOption.customProperties || {},
            sku: subOption.sku || `${formData.get('slug')}-${variant.name}-${option.value}-${subVariant.name}-${subOption.value}`.toUpperCase().replace(/[^A-Z0-9-]/g, '-'),
            subSubVariants: subOption.subSubVariants ? subOption.subSubVariants.map((subSubVariant: SubSubVariant) => ({
              ...subSubVariant,
              _id: toObjectId(subSubVariant._id as string | undefined),
              options: subSubVariant.options.map((subSubOption: SubSubVariantOption) => ({
                ...subSubOption,
                _id: toObjectId(subSubOption._id as string | undefined),
                customProperties: subSubOption.customProperties || {},
                sku: subSubOption.sku || `${formData.get('slug')}-${variant.name}-${option.value}-${subVariant.name}-${subOption.value}-${subSubVariant.name}-${subSubOption.value}`.toUpperCase().replace(/[^A-Z0-9-]/g, '-')
              }))
            })) : undefined
          }))
        })) : undefined
      }))
    }));

    // Always set variants, even if empty (to handle deletion of all variants)
    updateData.variants = processedVariants;

    // Only set addons if they exist (maintain existing behavior for addons)
    if (addons && addons.length > 0) {
      updateData.addons = addons;
    }

    // First, get the existing product to preserve data that's not being updated
    const existingProduct = await Product.findOne({ slug });
    if (!existingProduct) {
      return NextResponse.json({ success: false, error: 'Product not found' }, { status: 404 });
    }

    // Get the existing product as an object
    const existingProductObj = existingProduct.toObject();
    
    // Build update object with $set operator - only update provided fields
    const updateObj: any = { $set: {} };
    
    // Only include fields that are explicitly provided in the form data
    if (updateData.name) updateObj.$set.name = updateData.name;
    if (updateData.slug) updateObj.$set.slug = updateData.slug;
    if (updateData.price !== undefined) updateObj.$set.price = updateData.price;
    if (updateData.description) updateObj.$set.description = updateData.description;
    if (updateData.category) updateObj.$set.category = updateData.category;
    if (updateData.featured !== undefined) updateObj.$set.featured = updateData.featured;
    if (updateData.rating !== undefined) updateObj.$set.rating = updateData.rating;
    if (updateData.numReviews !== undefined) updateObj.$set.numReviews = updateData.numReviews;
    
    // Meta fields - allow setting to undefined (to clear them)
    if (metaTitle !== undefined) updateObj.$set.metaTitle = metaTitle;
    if (metaDescription !== undefined) updateObj.$set.metaDescription = metaDescription;
    if (metaKeywords !== undefined) updateObj.$set.metaKeywords = metaKeywords;
    
    // Only update arrays if they're provided (not empty check, but existence check)
    // This allows clearing arrays by sending empty arrays
    if (specifications !== undefined) updateObj.$set.specifications = specifications;
    if (shipping !== undefined && shipping !== null) updateObj.$set.shipping = shipping;
    if (updateData.images !== undefined) updateObj.$set.images = updateData.images;
    if (videoValue !== undefined) updateObj.$set.video = videoValue;
    if (updateData.colors !== undefined) updateObj.$set.colors = updateData.colors;
    if (updateData.sizes !== undefined) updateObj.$set.sizes = updateData.sizes;
    if (subcategories !== undefined) updateObj.$set.subcategories = subcategories;
    
    // Variants and addons
    if (updateData.variants !== undefined) updateObj.$set.variants = updateData.variants;
    if (updateData.addons !== undefined) updateObj.$set.addons = updateData.addons;

    console.log('MongoDB update operations:', JSON.stringify(updateObj, null, 2));
    console.log('Existing product rating/numReviews:', {
      rating: existingProductObj.rating,
      numReviews: existingProductObj.numReviews
    });
    console.log('New rating/numReviews from form:', {
      rating: updateData.rating,
      numReviews: updateData.numReviews
    });

    const product = await Product.findOneAndUpdate(
      { slug },
      updateObj,
      { new: true }
    ).populate('category', 'name slug');

    if (!product) {
      return NextResponse.json({ success: false, error: 'Product not found' }, { status: 404 });
    }

    const updatedProductObj = product.toObject();
    console.log('=== AFTER UPDATE DEBUG ===');
    console.log('Saved product meta fields:', {
      metaTitle: updatedProductObj.metaTitle,
      metaDescription: updatedProductObj.metaDescription,
      metaKeywords: updatedProductObj.metaKeywords
    });

    // Revalidate the product page cache immediately
    revalidatePath(`/product/${slug}`);
    revalidatePath('/products');
    revalidatePath('/');
    console.log(`Cache revalidated for product: ${slug}`);

    return NextResponse.json({
      success: true,
      data: updatedProductObj,
    });
  } catch (error) {
    console.error('Error updating product:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update product' },
      { status: 500 },
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> },
) {
  // Check admin authorization
  const authError = await requireAdmin(request);
  if (authError) return authError;

  try {
    await dbConnect();
    const { slug } = await params;

    const product = await Product.findOneAndDelete({ slug });

    if (!product) {
      return NextResponse.json({ success: false, error: 'Product not found' }, { status: 404 });
    }

    // Revalidate caches after deletion
    revalidatePath(`/product/${slug}`);
    revalidatePath('/products');
    revalidatePath('/');
    console.log(`Cache revalidated after deleting product: ${slug}`);

    return NextResponse.json({
      success: true,
      message: 'Product deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting product:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete product' },
      { status: 500 },
    );
  }
}
