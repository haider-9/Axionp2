'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';

export interface ActiveSale {
  _id: string;
  name: string;
  categorySlugs?: string[];
  productIds?: string[];
  endsAt: string;
  active: boolean;
  discountPercent: number;
}

interface ActiveSalesValue {
  sales: ActiveSale[];
  loading: boolean;
  refresh: () => Promise<void>;
}

const ActiveSalesContext = createContext<ActiveSalesValue | null>(null);

export function ActiveSalesProvider({ children }: { children: React.ReactNode }) {
  const [sales, setSales] = useState<ActiveSale[]>([]);
  const [loading, setLoading] = useState(true);
  const pending = useRef<AbortController | null>(null);

  const load = useCallback(async (replace = false) => {
    if (pending.current && !replace) return;
    pending.current?.abort();
    const request = new AbortController();
    pending.current = request;

    try {
      const response = await fetch('/api/sale?mode=all&view=summary', { signal: request.signal });
      const result = await response.json();
      if (!response.ok || !result.success || !Array.isArray(result.data)) {
        throw new Error('Could not load active sales');
      }
      if (!request.signal.aborted) setSales(result.data);
    } catch (error) {
      if (!request.signal.aborted) {
        console.error('Could not load active sales', error);
        setSales((current) => current.filter((sale) => Date.parse(sale.endsAt) > Date.now()));
      }
    } finally {
      if (pending.current === request) {
        pending.current = null;
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const poll = () => {
      if (document.visibilityState === 'visible') void load();
    };

    void load();
    const interval = window.setInterval(poll, 30_000);
    document.addEventListener('visibilitychange', poll);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', poll);
      pending.current?.abort();
      pending.current = null;
    };
  }, [load]);

  const refresh = useCallback(() => load(true), [load]);
  const value = useMemo(() => ({ sales, loading, refresh }), [sales, loading, refresh]);

  return <ActiveSalesContext.Provider value={value}>{children}</ActiveSalesContext.Provider>;
}

export function useActiveSales() {
  const value = useContext(ActiveSalesContext);
  if (!value) throw new Error('useActiveSales requires ActiveSalesProvider');
  return value;
}
