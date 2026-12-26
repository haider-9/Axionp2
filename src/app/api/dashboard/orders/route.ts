import { NextResponse } from 'next/server';
import { requireStaff } from '@/lib/adminAuth';
import dbConnect from '@/lib/db';
import { getOrderWorkload } from '@/lib/orderWorkload';
import Order from '@/models/Order';
import { User } from '@/models/User';

const pageSize = 10;
const off = { $ne: true };
const filters: Record<string, object> = {
  ordered: { isConfirmed: off, isShipped: off, isDelivered: off, isCancelled: off },
  confirmed: { isConfirmed: true, isShipped: off, isDelivered: off, isCancelled: off },
  shipped: { isShipped: true, isDelivered: off, isCancelled: off },
  delivered: { isDelivered: true, isCancelled: off },
  cancelled: { isCancelled: true },
};

export async function GET(request: Request) {
  const authError = await requireStaff();
  if (authError) return authError;
  const params = new URL(request.url).searchParams;
  const page = Math.max(1, Math.min(100000, parseInt(params.get('page') || '1', 10) || 1));
  const status = params.get('status') || 'all';
  const search = params.get('q')?.trim().slice(0, 120);

  try {
    await dbConnect();
    const query: Record<string, unknown> = Object.hasOwn(filters, status) ? { ...filters[status] } : {};
    if (search) {
      const pattern = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      const users = await User.find({ $or: [{ name: pattern }, { email: pattern }] }).distinct('_id');
      query.$or = [{ orderId: pattern }, { user: { $in: users } }, { customerEmail: pattern }, { 'shippingAddress.fullName': pattern }];
    }

    const [data, total, workload] = await Promise.all([
      Order.find(query, 'orderId user customerEmail shippingAddress.fullName totalPrice createdAt isConfirmed isShipped isDelivered isCancelled')
        .sort({ createdAt: -1, _id: -1 }).skip((page - 1) * pageSize).limit(pageSize)
        .populate({ path: 'user', model: User, select: 'name email' }).lean(),
      Order.countDocuments(query),
      params.get('workload') === 'true' ? getOrderWorkload() : undefined,
    ]);
    return NextResponse.json({ data, pages: Math.ceil(total / pageSize), workload });
  } catch (error) {
    console.error('Dashboard orders unavailable', error);
    return NextResponse.json({ error: 'Orders unavailable' }, { status: 500 });
  }
}
