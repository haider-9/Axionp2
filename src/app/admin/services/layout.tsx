import type { ReactNode } from 'react';
import { redirect } from 'next/navigation';
import { auth } from '@/lib/auth';
import { isFullAdmin } from '@/lib/roles';

export default async function ServicesAdminLayout({ children }: { children: ReactNode }) {
  const session = await auth();
  if (!session?.user?.id) redirect('/login?callbackUrl=/dashboard%3Ftab%3Dservices');
  if (!isFullAdmin(session.user.role)) redirect('/dashboard');
  return children;
}
