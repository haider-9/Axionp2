import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/adminAuth';
import { getDashboardData } from '@/lib/actions/dashboard';

export async function GET() {
  try {
    const authError = await requireAdmin();
    if (authError) return authError;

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
