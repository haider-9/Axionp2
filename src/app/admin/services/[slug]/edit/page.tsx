'use client';

import { useParams } from 'next/navigation';
import ServicesManagement from '@/components/dashboard/ServicesManagement';

export default function EditServicePage() {
  const params = useParams<{ slug: string }>();
  return <ServicesManagement editorSlug={params.slug} />;
}
