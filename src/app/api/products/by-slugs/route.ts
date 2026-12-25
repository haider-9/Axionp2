import { NextRequest, NextResponse } from 'next/server';
import { getRelatedProductsBySlugs } from '@/lib/servicesServer';

export async function GET(request: NextRequest) {
  const slugs = [...new Set(
    (request.nextUrl.searchParams.get('slugs') || '')
      .split(',')
      .map((slug) => slug.trim())
      .filter(Boolean),
  )].slice(0, 100);

  if (!slugs.length) return NextResponse.json({ success: true, data: [] });

  try {
    const products = await getRelatedProductsBySlugs(slugs);
    return NextResponse.json({ success: true, data: products });
  } catch (error) {
    console.error('[products/by-slugs] Failed to fetch selected products:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch selected products' }, { status: 500 });
  }
}