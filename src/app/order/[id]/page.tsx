import { headers } from 'next/headers';
import Image from 'next/image';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { getImageUrl } from '@/lib/utils';
import { OrderData, OrderItem } from '@/types';
import DownloadPDFButton from '@/app/order/[id]/DownloadPDFButton';
import OrderItemVariants from '../OrderItemVariants';
import { CheckIcon, TruckIcon, PackageIcon } from 'lucide-react';
import {
  Timeline,
  TimelineContent,
  TimelineDate,
  TimelineHeader,
  TimelineIndicator,
  TimelineItem,
  TimelineSeparator,
  TimelineTitle,
} from '@/components/ui/timeline';

async function getOrderById(orderId: string) {
  try {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/api/orders/${orderId}`,
      {
        cache: 'no-store',
        headers: { cookie: (await headers()).get('cookie') || '' },
      },
    );

    if (!response.ok) {
      return { success: false, error: 'Order not found' };
    }

    const result = await response.json();
    return result;
  } catch (error) {
    console.error('Error fetching order:', error);
    return { success: false, error: 'Failed to fetch order' };
  }
}

export default async function OrderDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const res = await getOrderById(id);
  if (!res.success) {
    return (
      <div className="max-w-6xl mx-auto py-10">
        <p className="text-sm text-muted-foreground">Order not found.</p>
      </div>
    );
  }
  const order: OrderData = res.data;
  const orderId = order.orderId;

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Order Details</h1>
            <div className="space-y-1 mt-1">
              <p className="text-sm sm:text-base text-gray-600">
                <span className="font-medium">Order ID:</span> {order.orderId || 'N/A'}
              </p>

              {order.isCancelled && (
                <div className="mt-2 rounded-md border border-red-200 bg-red-50 px-3 py-2 inline-flex items-center gap-2">
                  <span className="inline-flex h-2 w-2 rounded-full bg-red-500" />
                  <span className="text-red-700 text-xs sm:text-sm font-medium">
                    This order was cancelled
                    {order.cancelledAt
                      ? ` on ${new Date(order.cancelledAt).toLocaleDateString('en-US')}`
                      : ''}
                    .
                  </span>
                </div>
              )}
            </div>
          </div>
          <div className="w-full sm:w-auto">
            <DownloadPDFButton order={order} orderId={orderId} />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Left Column - Order Summary & Timeline */}
          <div className="lg:col-span-3 space-y-6">
            {/* Order Summary */}
            <Card>
              <CardHeader>
                <CardTitle>Order Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 text-sm">
                  <div className="flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-0">
                    <span className="text-gray-600 font-medium">Order Date:</span>
                    <span className="text-gray-900">
                      {new Date(order.createdAt).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })}
                    </span>
                  </div>
                  <div className="flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-0">
                    <span className="text-gray-600 font-medium">Payment Method:</span>
                    <span className="text-gray-900 capitalize">{order.paymentMethod}</span>
                  </div>
                  <div className="flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-0">
                    <span className="text-gray-600 font-medium">Delivery Type:</span>
                    <span className="text-gray-900">Standard</span>
                  </div>
                  <div className="flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-0">
                    <span className="text-gray-600 font-medium">Items:</span>
                    <span className="text-gray-900">{order.orderItems?.length || 0}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
            {/* Customer Details */}
            <Card>
              <CardHeader>
                <CardTitle>Customer Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 text-sm">
                <div className="space-y-1">
                  <span className="text-gray-600 font-medium">Name:</span>
                  <p className="text-gray-900">{order.user?.name}</p>
                </div>
                <div className="space-y-1">
                  <span className="text-gray-600 font-medium">Email:</span>
                  <p className="text-gray-900 break-all">{order.user?.email}</p>
                </div>
                <div className="space-y-1">
                  <span className="text-gray-600 font-medium">Phone:</span>
                  <p className="text-gray-900">{order.shippingAddress?.phone || 'N/A'}</p>
                </div>
                <div className="space-y-2 max-w-sm break-words">
                  <span className="text-gray-600 font-medium">Shipping Address:</span>
                  <div className="bg-gray-50 rounded-lg p-2">
                    <p className="font-medium text-gray-900 break-words">
                      {order.shippingAddress?.fullName}
                    </p>
                    <p className="text-gray-700 break-words">{order.shippingAddress?.address}</p>
                    <p className="text-gray-700">
                      {order.shippingAddress?.city}, {order.shippingAddress?.postalCode}
                    </p>
                    <p className="text-gray-700">{order.shippingAddress?.country || 'Pakistan'}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
          <div className="lg:col-span-2">
            {/* Order Timeline */}
            <Card className="h-full">
              <CardHeader>
                <CardTitle>Order Timeline</CardTitle>
              </CardHeader>
              <CardContent>
                <Timeline
                  defaultValue={
                    order.isDelivered ? 4 : order.isShipped ? 3 : order.isConfirmed ? 2 : 1
                  }
                >
                  <TimelineItem step={1}>
                    <TimelineHeader>
                      <TimelineSeparator />
                      <TimelineDate>
                        {new Date(order.createdAt).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </TimelineDate>
                      <TimelineTitle>Order Placed</TimelineTitle>
                      <TimelineIndicator className="group-data-completed/timeline-item:bg-(--color-logo) group-data-completed/timeline-item:text-primary-foreground flex size-6 items-center justify-center group-data-completed/timeline-item:border-none">
                        <PackageIcon
                          className="group-not-data-completed/timeline-item:hidden"
                          size={16}
                        />
                      </TimelineIndicator>
                    </TimelineHeader>
                    <TimelineContent>
                      Your order has been successfully placed and is being processed.
                    </TimelineContent>
                  </TimelineItem>

                  <TimelineItem step={2}>
                    <TimelineHeader>
                      <TimelineSeparator />
                      <TimelineDate>
                        {order.confirmedAt
                          ? new Date(order.confirmedAt).toLocaleDateString('en-US', {
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric',
                            })
                          : 'Pending'}
                      </TimelineDate>
                      <TimelineTitle>Order Confirmed</TimelineTitle>
                      <TimelineIndicator className="group-data-completed/timeline-item:bg-(--color-logo) group-data-completed/timeline-item:text-primary-foreground flex size-6 items-center justify-center group-data-completed/timeline-item:border-none">
                        <CheckIcon
                          className="group-not-data-completed/timeline-item:hidden"
                          size={16}
                        />
                      </TimelineIndicator>
                    </TimelineHeader>
                    <TimelineContent>
                      {order.isConfirmed
                        ? 'Your order has been confirmed and is being prepared for shipment.'
                        : 'Waiting for order confirmation from our team.'}
                    </TimelineContent>
                  </TimelineItem>

                  <TimelineItem step={3}>
                    <TimelineHeader>
                      <TimelineSeparator />
                      <TimelineDate>
                        {order.shippedAt
                          ? new Date(order.shippedAt).toLocaleDateString('en-US', {
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric',
                            })
                          : order.isConfirmed
                            ? 'In Progress'
                            : 'Pending'}
                      </TimelineDate>
                      <TimelineTitle>Order Shipped</TimelineTitle>
                      <TimelineIndicator className="group-data-completed/timeline-item:bg-(--color-logo) group-data-completed/timeline-item:text-primary-foreground flex size-6 items-center justify-center group-data-completed/timeline-item:border-none">
                        <TruckIcon
                          className="group-not-data-completed/timeline-item:hidden"
                          size={16}
                        />
                      </TimelineIndicator>
                    </TimelineHeader>
                    <TimelineContent>
                      {order.isShipped
                        ? 'Your order is on its way! Track your package for real-time updates.'
                        : order.isConfirmed
                          ? 'Your order is being prepared for shipment.'
                          : 'Order needs to be confirmed before shipping.'}
                    </TimelineContent>
                  </TimelineItem>

                  <TimelineItem step={4}>
                    <TimelineHeader>
                      <TimelineSeparator />
                      <TimelineDate>
                        {order.deliveredAt
                          ? new Date(order.deliveredAt).toLocaleDateString('en-US', {
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric',
                            })
                          : 'Pending'}
                      </TimelineDate>
                      <TimelineTitle>Order Delivered</TimelineTitle>
                      <TimelineIndicator className="group-data-completed/timeline-item:bg-(--color-logo) group-data-completed/timeline-item:text-primary-foreground flex size-6 items-center justify-center group-data-completed/timeline-item:border-none">
                        <CheckIcon
                          className="group-not-data-completed/timeline-item:hidden"
                          size={16}
                        />
                      </TimelineIndicator>
                    </TimelineHeader>
                    <TimelineContent>
                      {order.isDelivered
                        ? 'Your order has been successfully delivered. Thank you for your purchase!'
                        : "Your order will be delivered once it's shipped."}
                    </TimelineContent>
                  </TimelineItem>
                </Timeline>
              </CardContent>
            </Card>
          </div>
        </div>
       <Card className='mt-6'>
  <CardHeader>
    <CardTitle>Products</CardTitle>
  </CardHeader>
  <CardContent>
    {/* Desktop Table View */}
    <div className="hidden md:block">
      <div className="overflow-x-auto">
        <div className="space-y-4">
          {order.orderItems?.map((item: OrderItem, index: number) => (
            <div key={index} className="border border-gray-200 rounded-xl overflow-hidden hover:shadow-md transition-shadow">
              {/* Main Product Row */}
              <div className="bg-white p-4">
                <div className="flex items-start gap-4">
                  {/* Product Image */}
                  <div className="w-20 h-20 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0 border border-gray-200">
                    <Image
                      src={getImageUrl(item.image)}
                      alt={item.name}
                      width={80}
                      height={80}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  {/* Product Details */}
                  <div className="flex-1 min-w-0">
                    <h4 className="font-semibold text-lg text-gray-900 mb-2">{item.name}</h4>
                    
                    <div className="flex flex-wrap items-center gap-4 text-sm">
                      <div className="flex items-center gap-2">
                        <span className="text-gray-500">Quantity:</span>
                        <span className="font-semibold text-gray-900 bg-gray-100 px-3 py-1 rounded-full">
                          {item.qty}
                        </span>
                      </div>

                      {typeof item.salePercent === 'number' && item.salePercent > 0 && (
                        <div className="flex items-center gap-2">
                          <span className="bg-green-100 text-green-700 font-semibold px-3 py-1 rounded-full text-xs">
                            {item.salePercent}% OFF
                            {item.saleName && ` • ${item.saleName}`}
                          </span>
                        </div>
                      )}

                      <div className="flex items-center gap-2">
                        <span className="text-gray-500">Unit Price:</span>
                        <span className="font-semibold text-gray-900">
                          Rs. {item.price?.toLocaleString()}
                        </span>
                      </div>

                      <div className="ml-auto flex items-center gap-2">
                        <span className="text-gray-500">Total:</span>
                        <span className="font-bold text-lg text-green-600">
                          Rs. {(item.price * item.qty)?.toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <OrderItemVariants variants={item.variants} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>

    {/* Mobile Card View */}
    <div className="md:hidden space-y-4">
      {order.orderItems?.map((item: OrderItem, index: number) => (
        <div key={index} className="border border-gray-200 rounded-xl overflow-hidden">
          <div className="bg-white p-4">
            <div className="flex items-start gap-3 mb-3">
              <div className="w-20 h-20 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0 border border-gray-200">
                <Image
                  src={getImageUrl(item.image)}
                  alt={item.name}
                  width={80}
                  height={80}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="font-semibold text-base text-gray-900 mb-2 leading-tight">
                  {item.name}
                </h4>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs text-gray-500">Qty:</span>
                  <span className="font-semibold text-sm bg-gray-100 px-2 py-1 rounded-full">
                    {item.qty}
                  </span>
                  {typeof item.salePercent === 'number' && item.salePercent > 0 && (
                    <span className="bg-green-100 text-green-700 font-semibold px-2 py-1 rounded-full text-xs">
                      {item.salePercent}% OFF
                    </span>
                  )}
                </div>
              </div>
            </div>

            <OrderItemVariants variants={item.variants} />

            <div className="pt-3 border-t border-gray-100 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Unit Price:</span>
                <span className="font-semibold">Rs. {item.price?.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 font-medium">Total:</span>
                <span className="font-bold text-green-600">
                  Rs. {(item.price * item.qty)?.toLocaleString()}
                </span>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>

    <div className="mt-6 flex justify-end">
      <div className="bg-gradient-to-r from-green-50 to-green-100 rounded-lg p-4 border-2 border-green-200">
        <p className="text-sm text-gray-600 mb-1">Order Total</p>
        <p className="text-2xl sm:text-3xl font-bold text-green-600">
          Rs. {order.totalPrice?.toLocaleString()}
        </p>
      </div>
    </div>
  </CardContent>
</Card>
      </div>
    </div>
  );
}
