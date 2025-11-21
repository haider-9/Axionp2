import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { getDashboardData } from '@/lib/actions/dashboard';

export async function GET() {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const user = session.user;
    const isAdmin = user?.isAdmin || user?.role === 'admin' || user?.role === 'dev admin';
    const isOrderAdmin = user?.role === 'order admin';

    if (!isAdmin && !isOrderAdmin) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const dashboardData = await getDashboardData();

    return NextResponse.json(dashboardData);
  } catch (error) {
    console.error('Dashboard API error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch dashboard data' },
      { status: 500 }
    );
  }
}
