import Order from '@/models/Order';

export interface OrderWorkload {
  awaitingPayment: number;
  readyToDispatch: number;
  inTransit: number;
}

export async function getOrderWorkload(): Promise<OrderWorkload> {
  const [workload] = await Order.aggregate<OrderWorkload>([
    { $match: { isCancelled: { $ne: true }, isDelivered: { $ne: true } } },
    {
      $group: {
        _id: null,
        awaitingPayment: { $sum: { $cond: [{ $and: [
          { $eq: [{ $ifNull: ['$isShipped', false] }, false] }, { $eq: [{ $ifNull: ['$isPaid', false] }, false] },
        ] }, 1, 0] } },
        readyToDispatch: { $sum: { $cond: [{ $and: [
          { $eq: [{ $ifNull: ['$isShipped', false] }, false] }, { $eq: ['$isPaid', true] },
        ] }, 1, 0] } },
        inTransit: { $sum: { $cond: [{ $eq: ['$isShipped', true] }, 1, 0] } },
      },
    },
    { $project: { _id: 0 } },
  ]);
  return workload ?? { awaitingPayment: 0, readyToDispatch: 0, inTransit: 0 };
}
