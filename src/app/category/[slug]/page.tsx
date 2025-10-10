'use client';

import Loading from '@/loading';
import { useParams, useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function CategoryRedirect() {
  const params = useParams();
  const router = useRouter();
  const slug = params?.slug as string;

  useEffect(() => {
    if (slug) {
      // Redirect to products page with category filter
      router.replace(`/products?category=${encodeURIComponent(slug)}`);
    } else {
      // Fallback to products page
      router.replace('/products');
    }
  }, [slug, router]);

  // Show loading while redirecting
  return (
    <div className="flex items-center justify-center min-h-screen">
      <Loading></Loading>
    </div>
  );
}