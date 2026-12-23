import { NextResponse } from 'next/server';

export function POST() {
  return NextResponse.json(
    { success: false, error: 'Coupon usage is recorded when an order is placed' },
    { status: 410 },
  );
}
