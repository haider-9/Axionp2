import { requireStaff } from '@/lib/adminAuth';
import { NextRequest, NextResponse } from 'next/server';
import Order from '@/models/Order';
import { Types } from 'mongoose';
import { updateOrder } from '@/lib/updateOrder';
import { ensureDbConnection, readOrderDetails, type PopulatedOrder } from '@/lib/readOrderDetails';

// Interface for the update data
interface OrderUpdateData {
  isPaid?: boolean;
  paidAt?: Date | null;
  isDelivered?: boolean;
  deliveredAt?: Date | null;
  isCancelled?: boolean;
  cancelledAt?: Date | null;
  cancellationReason?: string;
  $set?: {
    'shipping.trackingNumber'?: string;
    'shipping.carrier'?: string;
    'shipping.updatedAt'?: Date;
  };
}

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  return readOrderDetails(id);
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const authError = await requireStaff();
  if (authError) return authError;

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
    const { id } = await params;
    if (!id || id === 'undefined' || id === 'null') {
      return NextResponse.json(
        { success: false, error: 'Valid order ID is required' },
        { status: 400 }
      );
    }

    // Parse form data from the request
    const formData = await request.formData();
    const updateData: OrderUpdateData = {};

    // Handle payment status
    if (formData.has('isPaid')) {
      updateData.isPaid = formData.get('isPaid') === 'true';
      updateData.paidAt = updateData.isPaid ? new Date() : null;
    }

    // Handle delivery status
    if (formData.has('isDelivered')) {
      updateData.isDelivered = formData.get('isDelivered') === 'true';
      updateData.deliveredAt = updateData.isDelivered ? new Date() : null;
    }

    // Handle cancellation
    if (formData.has('isCancelled')) {
      updateData.isCancelled = formData.get('isCancelled') === 'true';
      if (updateData.isCancelled) {
        updateData.cancelledAt = new Date();
        updateData.cancellationReason = formData.get('cancellationReason')?.toString() || '';
      } else {
        updateData.cancelledAt = null;
        updateData.cancellationReason = '';
      }
    }

    // Handle tracking info
    const trackingNumber = formData.get('trackingNumber');
    const carrier = formData.get('carrier');
    if (trackingNumber || carrier) {
      updateData.$set = {
        ...updateData.$set,
        'shipping.updatedAt': new Date(),
      };
      if (trackingNumber) {
        updateData.$set['shipping.trackingNumber'] = trackingNumber.toString();
      }
      if (carrier) {
        updateData.$set['shipping.carrier'] = carrier.toString();
      }
    }

    // Get current order to enforce business rules
    const currentOrder = await Order.findById(id).lean<PopulatedOrder | null>();
    if (!currentOrder) {
      return NextResponse.json(
        { success: false, error: 'Order not found' },
        { status: 404 }
      );
    }

    // Prevent updates to already-cancelled orders unless the action is cancelling now
    const isCancellingNow = formData.get('isCancelled') === 'true';
    const isAlreadyCancelled = currentOrder.isCancelled === true;
    const isOnlyCancellationUpdate = isCancellingNow && Object.keys(updateData).every((k) => ['isCancelled', 'cancelledAt', 'cancellationReason'].includes(k));
    if (isAlreadyCancelled && !isOnlyCancellationUpdate) {
      return NextResponse.json(
        { success: false, error: 'Cancelled orders cannot be updated' },
        { status: 400 }
      );
    }

    const order = await updateOrder(id, updateData);
    if (!order) {
      return NextResponse.json({ success: false, error: 'Order is already cancelled' }, { status: 409 });
    }
    const updated = await Order.findById(order._id)
      .populate({ path: 'user', select: 'name email', options: { strictPopulate: false } })
      .populate({ path: 'orderItems.product', select: 'name slug images', options: { strictPopulate: false } })
      .lean() as unknown as PopulatedOrder;

    // Normalize response similar to GET
    const orderResponse = {
      ...updated,
      _id: updated._id.toString(),
      orderId: updated.orderId || `ORD_${updated._id.toString().slice(-8).toUpperCase()}`,
      orderItems: updated.orderItems.map(item => ({
        ...item,
        _id: item._id.toString(),
        product: typeof item.product === 'object' && item.product !== null && !(item.product instanceof Types.ObjectId)
          ? {
              ...item.product,
              _id: item.product._id.toString()
            }
          : (item.product as Types.ObjectId | string | undefined)?.toString()
      })),
      user: updated.user && typeof updated.user === 'object' && !(updated.user instanceof Types.ObjectId)
        ? {
            _id: updated.user._id.toString(),
            name: updated.user.name || 'Guest User',
            email: updated.user.email || 'guest@example.com'
          }
        : { _id: updated.user?.toString() || 'guest', name: 'Guest User', email: 'guest@example.com' }
    };

    return NextResponse.json({ success: true, data: orderResponse });
  } catch (error) {
    console.error('Error updating order:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update order' },
      { status: 500 }
    );
  }
}
