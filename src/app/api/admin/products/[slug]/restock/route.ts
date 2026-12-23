import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Product from '@/models/Products';
import { requireAdmin } from '@/lib/adminAuth';
import { getInventoryEntries } from '@/lib/inventoryEntries';

type RestockProduct = Parameters<typeof getInventoryEntries>[0] & {
  _id: unknown;
  name: string;
  updatedAt?: Date;
};

type RouteContext = { params: Promise<{ slug: string }> };

function failure(error: string, status: number) {
  return NextResponse.json({ success: false, error }, { status });
}

function readStock(product: RestockProduct) {
  return {
    name: product.name,
    items: getInventoryEntries(product).map(({ id, label, stock }) => ({ id, label, stock })),
  };
}

async function findStock(slug: string) {
  await dbConnect();
  return Product.findOne({ slug }, 'name stock variants updatedAt').lean<RestockProduct>();
}

export async function GET(_request: NextRequest, { params }: RouteContext) {
  const authError = await requireAdmin();
  if (authError) return authError;

  try {
    const product = await findStock((await params).slug);
    if (!product) return failure('Product not found.', 404);
    return NextResponse.json({ success: true, data: readStock(product) });
  } catch (error) {
    console.error('Failed to load stock', error);
    return failure('Could not load current stock.', 500);
  }
}

function validQuantity(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;
}

export async function POST(request: NextRequest, { params }: RouteContext) {
  const authError = await requireAdmin();
  if (authError) return authError;

  try {
    const body = await request.json().catch(() => null);
    const stocks: { id: string; stock: number; previousStock?: number }[] = Array.isArray(body?.stocks) ? body.stocks : [];
    if (!stocks.length || !stocks.every((item) =>
      item && typeof item.id === 'string' && item.id && validQuantity(item.stock)
      && (item.previousStock === undefined || Number.isFinite(item.previousStock)),
    ) || new Set(stocks.map(({ id }) => id)).size !== stocks.length) {
      return failure('Submit one non-negative whole quantity per stock entry.', 400);
    }

    const product = await findStock((await params).slug);
    if (!product) return failure('Product not found.', 404);

    const entries = getInventoryEntries(product);
    const changes: Record<string, number> = {};
    const expected: Record<string, number | { $in: (number | null)[] }> = {};
    for (const { id, stock, previousStock } of stocks) {
      const matches = entries.filter((entry) => entry.id === id);
      if (matches.length !== 1 || (previousStock !== undefined && matches[0].stock !== previousStock)) {
        return failure('Stock changed since you opened this dialog. Reload stock and review your edits.', 409);
      }
      const entry = matches[0];
      changes[entry.path] = stock;
      expected[entry.path] = entry.stock === 0 ? { $in: [0, null] } : entry.stock;
    }

    const result = await Product.updateOne(
      { _id: product._id, updatedAt: product.updatedAt ?? { $exists: false }, ...expected },
      { $set: changes },
      { runValidators: true },
    );
    if (result.matchedCount !== 1) {
      return failure('Stock changed while you were saving. Reload stock and review your edits.', 409);
    }
    return NextResponse.json({ success: true, updated: stocks.length });
  } catch (error) {
    console.error('Failed to restock product', error);
    return failure('Could not save stock changes.', 500);
  }
}
