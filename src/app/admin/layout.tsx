import type { ReactNode } from 'react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { auth } from '@/lib/auth';
import { isStaff } from '@/lib/roles';

export const metadata = { robots: { index: false, follow: false } };

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const session = await auth();
  if (!session?.user?.id) redirect('/login?callbackUrl=/dashboard');
  if (!isStaff(session.user.role)) redirect('/');

  return (
    <div className="min-h-screen bg-muted text-foreground">
      <header className="border-b bg-background">
        <div className="catalog-container flex min-h-16 items-center gap-4">
          <Link
            href="/dashboard"
            className="inline-flex min-h-11 items-center gap-2 rounded-md text-sm font-medium hover:text-[var(--color-logo)] focus-visible:outline-2 focus-visible:outline-ring"
          >
            <ArrowLeft className="size-4" aria-hidden />
            Dashboard
          </Link>
          <span className="border-l pl-4 text-sm font-semibold">Axion Admin</span>
        </div>
      </header>
      <div className="catalog-container py-4 sm:py-8">{children}</div>
    </div>
  );
}
