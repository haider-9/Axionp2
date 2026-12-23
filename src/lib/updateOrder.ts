import type { UpdateQuery } from 'mongoose';
import dbConnect from '@/lib/db';
import { releaseCheckout } from '@/lib/checkout';
import Order from '@/models/Order';
import Coupon from '@/models/Coupon';
import { restoreStockForCancelledOrder } from '@/lib/stockManager';

export async function updateOrder(id: string, changes: UpdateQuery<unknown>) {
  const query = { _id: id, isCancelled: { $ne: true } };
  const options = { new: true, runValidators: true };

  if (changes.isCancelled !== true) {
    return Order.findOneAndUpdate(query, changes, options);
  }

  const mongo = await dbConnect();
  const session = await mongo.startSession();
  try {
    const order = await session.withTransaction(async () => {
      const updated = await Order.findOneAndUpdate({ ...query, isDelivered: { $ne: true } }, changes, { ...options, session });
      if (updated?.inventoryReserved) {
        await releaseCheckout(updated.orderItems, session);
        if (!updated.isPaid && updated.couponId) {
          await Coupon.updateOne(
            { _id: updated.couponId, usedCount: { $gt: 0 } },
            { $inc: { usedCount: -1 } },
            { session },
          );
        }
      }
      return updated;
    });

    if (order && !order.inventoryReserved) {
      await restoreStockForCancelledOrder(order.orderItems);
    }

    return order;
  } finally {
    await session.endSession();
  }
}
