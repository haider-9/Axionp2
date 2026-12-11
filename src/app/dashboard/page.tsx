import { isFullAdmin, isStaff } from '@/lib/roles';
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

  const { user } = session;
  if (!isStaff(user.role)) redirect('/');

  const dashboardData = isFullAdmin(user.role) ? await getDashboardData() : null;

  return <DashboardClient user={user} initialDashboardData={dashboardData} />;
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
