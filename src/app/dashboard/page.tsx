import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { auth } from '@/lib/auth';
import { getDashboardData } from '@/lib/actions/dashboard';
import DashboardClient from '@/components/dashboard/DashboardClient';
import Loading from '@/loading';

async function DashboardContent() {
  // Server-side authentication check
  const session = await auth();

  if (!session?.user) {
    redirect('/login?callbackUrl=/dashboard');
  }

  // Check if user has admin privileges
  const user = session.user;
  const isAdmin = user?.isAdmin || user?.role === 'admin' || user?.role === 'dev admin';
  const isOrderAdmin = user?.role === 'order admin';

  if (!isAdmin && !isOrderAdmin) {
    redirect('/');
  }

  const dashboardData = await getDashboardData();

  return <DashboardClient initialDashboardData={dashboardData} />;
}

export default function DashboardRoute() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center min-h-screen">
          <Loading />
        </div>
      }
    >
      <DashboardContent />
    </Suspense>
  );
}
