import { auth } from '@/lib/auth';
import { getOrderWorkload } from '@/lib/orderWorkload';
import { forbidden, isStaff, unauthorized } from '@/lib/adminAuth';
import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Order from '@/models/Order';
import { Types } from 'mongoose';
import { OrderData } from '@/types';
import { CheckoutError, priceCheckout, reserveCheckout } from '@/lib/checkout';
import { sendOrderPlacedEmails } from '@/lib/email';

// Extend the Order document with additional properties
type PopulatedOrder = Omit<OrderData, 'user' | 'orderItems'> & {
  _id: Types.ObjectId;
  user:
    | {
        _id: Types.ObjectId;
        name?: string;
        email?: string;
      }
    | Types.ObjectId
    | null;
  orderItems: Array<{
    _id: Types.ObjectId;
    product:
      | Types.ObjectId
      | { _id: Types.ObjectId; name?: string; slug?: string; images?: string[] };
    quantity: number;
    price: number;
  }>;
  orderId: string;
  createdAt: Date;
  updatedAt: Date;
};

interface OrderQuery {
  user?: string | Types.ObjectId;
  isPaid?: boolean;
  isDelivered?: boolean;
  isCancelled?: boolean;
}

export async function POST(request: NextRequest) {
  const identity = await auth();
  if (!identity?.user?.id) return unauthorized();
  const userId = identity.user.id;

  let checkoutKey: string | undefined;
  try {
    const body = await request.json();
    const mongo = await dbConnect();

    if (body.quoteOnly === true) {
      const { summary } = await priceCheckout(body.orderItems, body.couponCode);
      return NextResponse.json({ success: true, quote: summary });
    }

    if (typeof body.checkoutKey !== 'string' || !/^[a-f0-9-]{36}$/i.test(body.checkoutKey)) {
      throw new CheckoutError('A checkout request ID is required');
    }
    checkoutKey = body.checkoutKey;
    const paymentMethod = body.paymentMethod;
    if (paymentMethod !== 'easypaisa' && paymentMethod !== 'Bank Transfer') {
      throw new CheckoutError('Select a valid payment method');
    }

    const address = body.shippingAddress;
    if (!address || !['fullName', 'address', 'city', 'postalCode', 'phone'].every(
      (field) => typeof address[field] === 'string' && address[field].trim() && address[field].length <= 500,
    )) {
      throw new CheckoutError('Enter your complete shipping address');
    }

    const key = { user: userId, checkoutKey };
    const existing = await Order.findOne(key);
    if (existing) return createdOrderResponse(existing);

    const session = await mongo.startSession();
    try {
      const order = await session.withTransaction(async () => {
        const replay = await Order.findOne(key).session(session);
        if (replay) return { order: replay, created: false };

        const quote = await priceCheckout(body.orderItems, body.couponCode, session);
        const { itemsPrice, discountAmount, totalPrice } = quote.summary;
        if (body.quoteVersion !== quote.summary.version) {
          return { quote: quote.summary };
        }

        await reserveCheckout(quote, session);
        const [created] = await Order.create([{
          ...key,
          customerEmail: identity.user.email,
          orderItems: quote.pricedItems,
          shippingAddress: {
            fullName: address.fullName.trim(),
            address: address.address.trim(),
            city: address.city.trim(),
            postalCode: address.postalCode.trim(),
            phone: address.phone.trim(),
          },
          paymentMethod,
          itemsPrice,
          discountAmount,
          couponCode: quote.coupon?.code,
          couponId: quote.coupon?._id,
          shippingPrice: 0,
          taxPrice: 0,
          totalPrice,
          inventoryReserved: true,
          isPaid: false,
        }], { session });
        return { order: created, created: true };
      });
      if (order.quote) {
        return NextResponse.json(
          { success: false, error: 'Prices changed. Review the updated total.', quote: order.quote },
          { status: 409 },
        );
      }

      if (order.created) {
        const savedOrder = order.order;
        const emailResult = await sendOrderPlacedEmails({
          customerEmail: identity.user.email,
          orderId: savedOrder.orderId,
          fullName: savedOrder.shippingAddress.fullName,
          address: savedOrder.shippingAddress.address,
          city: savedOrder.shippingAddress.city,
          postalCode: savedOrder.shippingAddress.postalCode,
          phone: savedOrder.shippingAddress.phone || '',
          paymentMethod: savedOrder.paymentMethod,
          itemsPrice: savedOrder.itemsPrice,
          discountAmount: savedOrder.discountAmount,
          totalPrice: savedOrder.totalPrice,
          items: savedOrder.orderItems.map((item: { name: string; quantity: number; price: number }) => ({
            name: item.name,
            quantity: item.quantity,
            price: item.price,
          })),
        });
        if (!emailResult.success) console.warn('Order email delivery failed:', emailResult.error);
      }

      return createdOrderResponse(order.order);
    } finally {
      await session.endSession();
    }
  } catch (error) {
    if (error instanceof CheckoutError) {
      return NextResponse.json({ success: false, error: error.message }, { status: error.status });
    }
    if (checkoutKey && error && typeof error === 'object' && 'code' in error && error.code === 11000) {
      const existing = await Order.findOne({ user: userId, checkoutKey });
      if (existing) return createdOrderResponse(existing);
    }
    console.error('Error creating order:', error);
    return NextResponse.json({ success: false, error: 'Failed to create order' }, { status: 500 });
  }
}

function createdOrderResponse(order: { _id: unknown; orderId: string; totalPrice: number; paymentMethod: string }) {
  const { _id, orderId, totalPrice, paymentMethod } = order;
  return NextResponse.json({
    success: true,
    data: { _id: String(_id), orderId, totalPrice, paymentMethod },
  }, { status: 201 });
}

export async function GET(request: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return unauthorized();

  const { searchParams } = new URL(request.url);
  const includeWorkload = searchParams.get('includeWorkload') === 'true';
  if (includeWorkload && !isStaff(session.user.role)) return forbidden();

  try {
    // Enhanced connection with retry mechanism
    let retries = 3;
    let lastError;
    while (retries > 0) {
      try {
        await Promise.race([
          dbConnect(),
          new Promise((_, reject) => setTimeout(() => reject(new Error('DB timeout')), 10000)), // Increased timeout
        ]);
        break;
      } catch (error) {
        lastError = error;
        retries--;
        console.warn(`Database connection attempt failed, ${retries} retries left:`, error);
        if (retries === 0) throw lastError;
        await new Promise((resolve) => setTimeout(resolve, 2000 * (4 - retries))); // Exponential backoff
      }
    }

    const userId = isStaff(session.user.role) ? searchParams.get('userId') : session.user.id;
    const status = searchParams.get('status');
    const limit = searchParams.get('limit');
    const page = Math.max(1, Number.parseInt(searchParams.get('page') || '', 10) || 1);

    const query: OrderQuery = {};

    const limitNum = Math.min(100, Math.max(1, Number.parseInt(limit || '', 10) || 50));
    // Enhanced user filtering with proper ObjectId handling
    if (userId && userId !== 'undefined' && userId !== 'null' && userId.trim() !== '') {
      try {
        // Validate ObjectId format before creating
        if (Types.ObjectId.isValid(userId)) {
          query.user = new Types.ObjectId(userId);
        } else {
          console.warn(`Invalid userId format: ${userId}`);
          // Return empty result for invalid user IDs
          return NextResponse.json({
            success: true,
            data: [],
            pagination: {
              page,
              limit: limitNum,
              total: 0,
              pages: 0,
            },
          });
        }
      } catch (error) {
        console.error(`Error processing userId ${userId}:`, error);
        return NextResponse.json({
          success: true,
          data: [],
          pagination: {
            page,
            limit: limitNum,
            total: 0,
            pages: 0,
          },
        });
      }
    }

    if (status) {
      switch (status) {
        case 'paid':
          query.isPaid = true;
          break;
        case 'delivered':
          query.isDelivered = true;
          break;
        case 'cancelled':
          query.isCancelled = true;
          break;
      }
    }

    const skip = (page - 1) * limitNum;

    try {
      // Get orders with improved error handling for population
      const [orders, total, workload] = await Promise.all([
        (async () => {
          try {
            // First try with population
            const populatedOrders = await Order.find(query)
              .populate({
                path: 'user',
                select: 'name email',
                options: {
                  strictPopulate: false,
                },
              })
              .populate({
                path: 'orderItems.product',
                select: 'name slug',
                options: { strictPopulate: false },
              })
              .sort({ createdAt: -1 })
              .skip(skip)
              .limit(limitNum)
              .lean();

            return populatedOrders.map((order) => {
              const typedOrder = order as unknown as PopulatedOrder;
              // Ensure orderId is included
              const orderId =
                typedOrder.orderId || `ORD_${typedOrder._id.toString().slice(-8).toUpperCase()}`;

              // Handle user population with better error checking
              let userInfo: { name: string; email: string };
              if (
                typedOrder.user &&
                typeof typedOrder.user === 'object' &&
                !(typedOrder.user instanceof Types.ObjectId)
              ) {
                // User is populated
                userInfo = {
                  name: typedOrder.user.name || 'Guest User',
                  email: typedOrder.user.email || 'guest@example.com',
                };
              } else {
                // User is not populated or is an ObjectId
                userInfo = { name: 'Guest User', email: 'guest@example.com' };
              }

              return {
                ...typedOrder,
                _id: typedOrder._id.toString(),
                orderId,
                user: userInfo,
                // Convert any ObjectId fields to strings with better error handling
                orderItems: typedOrder.orderItems.map((item) => ({
                  ...item,
                  _id: item._id.toString(),
                  product:
                    typeof item.product === 'object' &&
                    item.product !== null &&
                    !(item.product instanceof Types.ObjectId)
                      ? {
                          ...item.product,
                          _id: item.product._id.toString(),
                        }
                      : item.product?.toString() || 'unknown',
                })),
              };
            });
          } catch (populationError) {
            console.warn('Population failed, trying without population:', populationError);

            // Fallback: fetch without population
            const rawOrders = await Order.find(query)
              .sort({ createdAt: -1 })
              .skip(skip)
              .limit(limitNum)
              .lean();

            return rawOrders.map((order) => {
              const typedOrder = order as unknown as PopulatedOrder;
              return {
                ...typedOrder,
                _id: typedOrder._id.toString(),
                orderId:
                  typedOrder.orderId || `ORD_${typedOrder._id.toString().slice(-8).toUpperCase()}`,
                user: { name: 'Guest User', email: 'guest@example.com' },
                orderItems: typedOrder.orderItems.map((item) => ({
                  ...item,
                  _id: item._id.toString(),
                  product:
                    typeof item.product === 'object' &&
                    item.product !== null &&
                    !(item.product instanceof Types.ObjectId)
                      ? item.product._id.toString()
                      : item.product?.toString() || 'unknown',
                })),
              };
            });
          }
        })(),
        Order.countDocuments(query),
        includeWorkload ? getOrderWorkload() : undefined,
      ]);

      return NextResponse.json({
        success: true,
        data: orders,
        workload,
        pagination: {
          page,
          limit: limitNum,
          total,
          pages: Math.ceil(total / limitNum),
        },
      });
    } catch (queryError) {
      console.error('Database query failed:', queryError);
      throw queryError;
    }
  } catch (error) {
    console.error('Error fetching orders:', error);

    if (error instanceof Error) {
      if (error.message === 'DB timeout') {
        return NextResponse.json(
          { success: false, error: 'Database connection timeout. Please try again.' },
          { status: 504 },
        );
      }
    }

    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch orders. Please check your connection and try again.',
      },
      { status: 500 },
    );
  }
}
