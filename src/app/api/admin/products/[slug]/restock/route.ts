import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Product from '@/models/Products';
import { requireAdmin } from '@/lib/adminAuth';
import mongoose from 'mongoose';

export async function POST(request: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  // Admin auth
  const authError = await requireAdmin(request);
  if (authError) return authError;

  try {
    await dbConnect();
    const { slug } = await params;
    const body = await request.json();
    const stocks: Array<{ id: string; stock: number }> = Array.isArray(body?.stocks) ? body.stocks : [];

    if (!stocks.length) {
      return NextResponse.json({ success: false, error: 'No stock data provided' }, { status: 400 });
    }

    const product = await Product.findOne({ slug });
    if (!product) {
      return NextResponse.json({ success: false, error: 'Product not found' }, { status: 404 });
    }

    // Helper to update nested option stock by matching _id or sku
    const updateOptionStock = (opt: any) => {
      const optId = opt._id ? String(opt._id) : undefined;
      for (const s of stocks) {
        if ((optId && optId === String(s.id)) || (opt.sku && opt.sku === s.id) || (opt.value && opt.value === s.id)) {
          opt.stock = Number(s.stock || 0);
        }
      }
    };

    // Traverse variants and nested structures
    if (Array.isArray(product.variants)) {
      product.variants.forEach((variant: any) => {
        if (!Array.isArray(variant.options)) return;
        variant.options.forEach((option: any) => {
          // If option has subVariants
          if (Array.isArray(option.subVariants) && option.subVariants.length > 0) {
            option.subVariants.forEach((sv: any) => {
              if (Array.isArray(sv.options)) {
                sv.options.forEach((subOpt: any) => {
                  // deeper subSubVariants
                  if (Array.isArray(subOpt.subSubVariants) && subOpt.subSubVariants.length > 0) {
                    subOpt.subSubVariants.forEach((ssv: any) => {
                      if (Array.isArray(ssv.options)) {
                        ssv.options.forEach((leaf: any) => updateOptionStock(leaf));
                      }
                    });
                  }
                  updateOptionStock(subOpt);
                });
              }
            });
            // Also update stock on option if applicable
            updateOptionStock(option);
            return;
          }

          // If option has subSubVariants directly
          if (Array.isArray(option.subSubVariants) && option.subSubVariants.length > 0) {
            option.subSubVariants.forEach((ssv: any) => {
              if (Array.isArray(ssv.options)) {
                ssv.options.forEach((leaf: any) => updateOptionStock(leaf));
              }
            });
            updateOptionStock(option);
            return;
          }

          // Leaf option
          updateOptionStock(option);
        });
      });
    }

    await product.save();

    return NextResponse.json({ success: true, data: product.toObject() });
  } catch (error) {
    console.error('Error in restock route:', error);
    return NextResponse.json({ success: false, error: 'Failed to update stocks' }, { status: 500 });
  }
}
