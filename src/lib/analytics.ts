import { sendGAEvent } from '@next/third-parties/google';

// Custom event tracking functions
export const trackEvent = (eventName: string, parameters?: Record<string, any>) => {
  if (typeof window !== 'undefined' && process.env.NEXT_PUBLIC_GA_ID) {
    console.log(`[GA4] ${eventName}`, parameters);
    sendGAEvent('event', eventName, parameters || {});
  }
};

// Predefined event tracking functions for common actions
export const trackPurchase = (transactionId: string, value: number, currency = 'PKR', items?: any[]) => {
  trackEvent('purchase', {
    transaction_id: transactionId,
    value,
    currency,
    items,
  });
};

export const trackAddToCart = (currency = 'PKR', value: number, items?: any[]) => {
  trackEvent('add_to_cart', {
    currency,
    value,
    items,
  });
};

export const trackRemoveFromCart = (currency = 'PKR', value: number, items?: any[]) => {
  trackEvent('remove_from_cart', {
    currency,
    value,
    items,
  });
};

export const trackBeginCheckout = (currency = 'PKR', value: number, items?: any[]) => {
  trackEvent('begin_checkout', {
    currency,
    value,
    items,
  });
};

export const trackViewItem = (currency = 'PKR', value: number, items?: any[]) => {
  trackEvent('view_item', {
    currency,
    value,
    items,
  });
};

export const trackSearch = (searchTerm: string) => {
  trackEvent('search', {
    search_term: searchTerm,
  });
};

export const trackLogin = (method?: string) => {
  trackEvent('login', {
    method: method || 'email',
  });
};

export const trackSignUp = (method?: string) => {
  trackEvent('sign_up', {
    method: method || 'email',
  });
};

export const trackShare = (contentType: string, itemId: string) => {
  trackEvent('share', {
    content_type: contentType,
    item_id: itemId,
  });
};

export const trackPageView = (pagePath: string, pageTitle?: string) => {
  trackEvent('page_view', {
    page_path: pagePath,
    page_title: pageTitle,
  });
};