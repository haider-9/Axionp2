'use client';

import { useEffect, useSyncExternalStore } from 'react';

interface ApiOrder {
  _id?: string;
  orderId?: string;
  orderItems?: { name?: string; image?: string }[];
  isCancelled?: boolean;
  isDelivered?: boolean;
  isPaid?: boolean;
  createdAt: string;
  totalPrice?: number;
}

function formatOrders(orders: ApiOrder[]) {
  return orders.map((order, index) => ({
    id: order._id || `order-${index}`,
    orderId: order.orderId || `ORD_${order._id?.slice(-8).toUpperCase() || index}`,
    name: order.orderItems?.[0]?.name || 'Order Items',
    status: order.isCancelled ? 'Cancelled'
      : order.isDelivered ? 'Delivered'
      : order.isPaid ? 'Processing' : 'Pending',
    date: new Date(order.createdAt).toLocaleDateString(),
    totalPrice: order.totalPrice ?? 0,
    images: (order.orderItems ?? []).flatMap((item) => item.image ? [item.image] : []),
  }));
}

type OrderQuery =
  | { status: 'loading' }
  | { status: 'success'; orders: ReturnType<typeof formatOrders>; fetchedAt: number }
  | { status: 'error' };

const cache = new Map<string, OrderQuery>();
const listeners = new Set<() => void>();
const freshnessMs = 60_000;

function notify() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

export function invalidateProfileOrders(userId?: string) {
  if (userId) cache.delete(userId);
  else cache.clear();
  notify();
}

async function fetchOrders(userId: string) {
  for (let attempt = 1; ; attempt++) {
    try {
      const params = new URLSearchParams({ userId });
      const response = await fetch(`/api/orders?${params}`, {
        signal: AbortSignal.timeout(15_000),
        cache: 'no-store',
      });
      if (!response.ok) throw new Error(`Orders request failed (${response.status})`);
      const result = await response.json();
      if (!result.success || !Array.isArray(result.data)) throw new Error('Invalid orders response');
      return formatOrders(result.data);
    } catch (error) {
      if (attempt === 3) throw error;
      await new Promise((resolve) => setTimeout(resolve, 2000 * (attempt + 1)));
    }
  }
}

function loadOrders(userId: string) {
  const cached = cache.get(userId);
  if (cached?.status === 'loading') return;
  if (cached?.status === 'success' && Date.now() - cached.fetchedAt < freshnessMs) return;

  const request: OrderQuery = { status: 'loading' };
  cache.set(userId, request);
  notify();

  void fetchOrders(userId).then(
    (orders) => {
      if (cache.get(userId) !== request) return;
      cache.set(userId, { status: 'success', orders, fetchedAt: Date.now() });
      notify();
    },
    (error) => {
      if (cache.get(userId) !== request) return;
      console.error('Failed to load profile orders', error);
      cache.set(userId, { status: 'error' });
      notify();
    },
  );
}

const emptyOrders: ReturnType<typeof formatOrders> = [];

export function useProfileOrders(userId?: string) {
  const query = useSyncExternalStore(
    subscribe,
    () => userId ? cache.get(userId) : undefined,
    () => undefined,
  );

  useEffect(() => {
    if (userId) loadOrders(userId);
  }, [userId]);

  const needsLoad = !query;
  useEffect(() => {
    if (userId && needsLoad) loadOrders(userId);
  }, [userId, needsLoad]);

  return {
    orders: query?.status === 'success' ? query.orders : emptyOrders,
    loading: Boolean(userId && (!query || query.status === 'loading')),
    failed: query?.status === 'error',
    retry: () => { if (userId) loadOrders(userId); },
  };
}
