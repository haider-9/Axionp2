'use server';

import { revalidatePath } from 'next/cache';
import dbConnect from '@/lib/db';
import { getInventoryEntries } from '@/lib/inventoryEntries';
import { getOrderWorkload, type OrderWorkload } from '@/lib/orderWorkload';
import { isFullAdmin } from '@/lib/roles';
import Order from '@/models/Order';
import Product from '@/models/Products';

interface PaidDay {
  date: string;
  value: number;
  orders: number;
}

export interface DashboardData {
  totals: { paidValue: number; previousPaidValue: number; paidOrders: number };
  workload: OrderWorkload;
  paidTrend: { date: string; label: string; value: number }[];
  recentOrders: { id: string; customer: string; total: number }[];
  topProducts: { id: string; name: string; units: number }[];
  lowStockProducts: { name: string; stock: number; status: string; slug: string }[];
}

const DAY = 86_400_000;
const PAKISTAN_OFFSET = 5 * 60 * 60 * 1000;
const formatDay = new Intl.DateTimeFormat('en-PK', {
  timeZone: 'Asia/Karachi', month: 'short', day: 'numeric',
});

export async function getDashboardData(): Promise<DashboardData | null> {
  try {
    const { auth } = await import('@/lib/auth');
    const session = await auth();
    if (!session?.user?.id || !isFullAdmin(session.user.role)) return null;

    await dbConnect();

    const now = new Date();
    const todayInPakistan = new Date(now.getTime() + PAKISTAN_OFFSET).toISOString().slice(0, 10);
    const today = new Date(`${todayInPakistan}T00:00:00+05:00`).getTime();
    const periodStart = new Date(today - 29 * DAY);
    const previousStart = new Date(today - 59 * DAY);
    const [paidResults, workload, orders, products] = await Promise.all([
      Order.aggregate<{
        days: PaidDay[];
        topProducts: { _id: string; name: string; units: number }[];
      }>([
        { $match: {
          isPaid: true,
          isCancelled: { $ne: true },
          $or: [{ paidAt: { $gte: previousStart } }, { paidAt: null, createdAt: { $gte: previousStart } }],
        } },
        { $project: {
          _id: 0,
          date: { $ifNull: ['$paidAt', '$createdAt'] },
          totalPrice: 1,
          'orderItems.product': 1,
          'orderItems.name': 1,
          'orderItems.quantity': 1,
          'orderItems.qty': 1,
        } },
        { $match: { date: { $lte: now } } },
        { $facet: {
          days: [
            { $group: {
              _id: { $dateToString: { format: '%Y-%m-%d', date: '$date', timezone: 'Asia/Karachi' } },
              value: { $sum: '$totalPrice' }, orders: { $sum: 1 },
            } },
            { $project: { _id: 0, date: '$_id', value: 1, orders: 1 } },
          ],
          topProducts: [
            { $match: { date: { $gte: periodStart } } },
            { $unwind: '$orderItems' },
            { $group: {
              _id: { $ifNull: ['$orderItems.product', '$orderItems.name'] },
              name: { $first: '$orderItems.name' },
              units: { $sum: { $ifNull: ['$orderItems.quantity', { $ifNull: ['$orderItems.qty', 0] }] } },
            } },
            { $match: { units: { $gt: 0 }, name: { $type: 'string' } } },
            { $sort: { units: -1, _id: 1 } },
            { $limit: 5 },
          ],
        } },
      ]),
      getOrderWorkload(),
      Order.find({}, 'orderId shippingAddress.fullName totalPrice').sort({ createdAt: -1 }).limit(5).lean(),
      Product.find({}, 'name slug stock variants').lean<
        ({ name: string; slug: string } & Parameters<typeof getInventoryEntries>[0])[]
      >(),
    ]);

    const paid = paidResults[0];
    const byDay = new Map(paid?.days.map((day) => [day.date, day]));
    const totals = { paidValue: 0, previousPaidValue: 0, paidOrders: 0 };
    const paidTrend = [];
    for (let offset = 59; offset >= 0; offset--) {
      const day = new Date(today - offset * DAY);
      const date = new Date(day.getTime() + PAKISTAN_OFFSET).toISOString().slice(0, 10);
      const totalsForDay = byDay.get(date);
      if (offset >= 30) {
        totals.previousPaidValue += totalsForDay?.value ?? 0;
      } else {
        const value = totalsForDay?.value ?? 0;
        totals.paidValue += value;
        totals.paidOrders += totalsForDay?.orders ?? 0;
        paidTrend.push({ date, label: formatDay.format(day), value });
      }
    }

    const lowStockProducts = products.flatMap((product) =>
      getInventoryEntries(product).filter(({ stock }) => stock <= 10).map(({ label, stock }) => ({
        name: label ? `${product.name} — ${label}` : product.name,
        stock,
        status: stock <= 0 ? 'Out of stock' : stock <= 5 ? 'Low' : 'Watch',
        slug: product.slug,
      })),
    ).sort((a, b) => a.stock - b.stock);

    return {
      totals,
      workload,
      paidTrend,
      recentOrders: orders.map((order) => ({
        id: order.orderId || String(order._id),
        customer: order.shippingAddress?.fullName || 'Guest',
        total: order.totalPrice ?? 0,
      })),
      topProducts: (paid?.topProducts ?? []).map(({ _id, name, units }) => ({ id: String(_id), name, units })),
      lowStockProducts,
    };
  } catch (error) {
    console.error('Error fetching dashboard data:', error);
    return null;
  }
}

export async function refreshDashboardData() {
  const data = await getDashboardData();
  if (data) revalidatePath('/dashboard', 'page');
  return data;
}
