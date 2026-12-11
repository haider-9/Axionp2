import type { ReactNode } from 'react';
import { redirect } from 'next/navigation';
import { auth } from '@/lib/auth';
import { isStaff } from '@/lib/roles';

export default async function ProjectEditorLayout({ children }: { children: ReactNode }) {
  const session = await auth();
  if (!session?.user?.id) redirect('/login?callbackUrl=/dashboard');
  if (!isStaff(session.user.role)) redirect('/');
  return children;
}
