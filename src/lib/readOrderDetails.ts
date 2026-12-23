import 'server-only';

import { auth } from '@/lib/auth';
import { isStaff, unauthorized } from '@/lib/adminAuth';
import dbConnect from '@/lib/db';
import Order from '@/models/Order';
import type { OrderData } from '@/types';
import { Types } from 'mongoose';
import { NextResponse } from 'next/server';
import type { SelectedVariant } from '@/lib/productVariants';

export type PopulatedOrder = Omit<OrderData, 'user' | 'orderItems'> & {
  user: {
    _id: Types.ObjectId;
    name?: string;
    email?: string;
  } | Types.ObjectId | null;
  orderItems: Array<{
    _id: Types.ObjectId;
    product: Types.ObjectId | { _id: Types.ObjectId; name?: string; slug?: string; images?: string[] };
    quantity?: number;
    qty?: number;
    price: number;
    variants?: SelectedVariant[];
  }>;
  orderId?: string;
};

// Helper function to handle database connection with retries
export async function ensureDbConnection(): Promise<boolean> {
  try {
    await dbConnect();
    return true;
  } catch (error) {
    console.error('Database connection failed:', error);
    return false;
  }
}

export async function readOrderDetails(id: string) {
  const session = await auth();
  if (!session?.user?.id) return unauthorized();

  try {
    // Ensure database connection
    const isConnected = await ensureDbConnection();
    if (!isConnected) {
      return NextResponse.json(
        { success: false, error: 'Database connection failed' },
        { status: 500 }
      );
    }

    // Extract and validate ID
    if (!id || id === 'undefined' || id === 'null') {
      return NextResponse.json(
        { success: false, error: 'Valid order ID is required' },
        { status: 400 }
      );
    }

    const query = isStaff(session.user.role)
      ? { _id: id }
      : { _id: id, user: session.user.id };

    try {
      // Try to fetch order with full population
      const order = await Order.findOne(query)
        .populate({
          path: 'user',
          select: 'name email',
          options: { strictPopulate: false }
        })
        .populate({
          path: 'orderItems.product',
          select: 'name slug images',
          options: { strictPopulate: false }
        })
        .lean() as unknown as PopulatedOrder;

      if (!order) {
        return NextResponse.json(
          { success: false, error: 'Order not found' },
          { status: 404 }
        );
      }

      // Ensure orderId is included in the response
      const orderResponse = {
        ...order,
        _id: order._id.toString(),
        orderId: order.orderId || `ORD_${order._id.toString().slice(-8).toUpperCase()}`,
        // Convert any ObjectId fields to strings
        orderItems: order.orderItems.map(item => ({
          ...item,
          _id: item._id.toString(),
          product: typeof item.product === 'object' && item.product !== null && !(item.product instanceof Types.ObjectId)
            ? {
                ...item.product,
                _id: item.product._id.toString()
              }
            : item.product?.toString()
        })),
        // Handle user population
        user: order.user && typeof order.user === 'object' && !(order.user instanceof Types.ObjectId)
          ? {
              _id: order.user._id.toString(),
              name: order.user.name || 'Guest User',
              email: order.user.email || 'guest@example.com'
            }
          : { _id: order.user?.toString() || 'guest', name: 'Guest User', email: 'guest@example.com' }
      };

      return NextResponse.json({
        success: true,
        data: orderResponse,
      });
    } catch (populationError) {
      console.warn('Population failed, trying without:', populationError);

      // Fallback: fetch without population
      const order = await Order.findOne(query).lean() as unknown as PopulatedOrder;

      if (!order) {
        return NextResponse.json(
          { success: false, error: 'Order not found' },
          { status: 404 }
        );
      }

      // Ensure orderId is included in the fallback response
      const orderResponse = {
        ...order,
        _id: order._id.toString(),
        orderId: order.orderId || `ORD_${order._id.toString().slice(-8).toUpperCase()}`,
        // Convert any ObjectId fields to strings
        orderItems: order.orderItems.map(item => ({
          ...item,
          _id: item._id.toString(),
          product: typeof item.product === 'object' && item.product !== null && !(item.product instanceof Types.ObjectId)
            ? {
                ...item.product,
                _id: item.product._id.toString()
              }
            : item.product?.toString()
        })),
        // Handle user population
        user: order.user && typeof order.user === 'object' && !(order.user instanceof Types.ObjectId)
          ? {
              _id: order.user._id.toString(),
              name: order.user.name || 'Guest User',
              email: order.user.email || 'guest@example.com'
            }
          : { _id: order.user?.toString() || 'guest', name: 'Guest User', email: 'guest@example.com' }
      };

      return NextResponse.json({
        success: true,
        data: orderResponse,
        warning: 'Fetched without population due to error'
      });
    }
  } catch (error) {
    console.error('Error fetching order:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch order' },
      { status: 500 }
    );
  }
}
