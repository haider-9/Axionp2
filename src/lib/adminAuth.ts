import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';

type RouteContext = {
  params?: Record<string, string>;
};

export async function requireAdmin(request: NextRequest) {
  console.log(request);
  try {
    // Use the same auth method as the verify endpoint
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json(
        { success: false, error: 'Authentication required' },
        { status: 401 },
      );
    }

    const user = session.user;
    const isAdmin = user.isAdmin || user.role === 'admin' || user.role === 'dev admin';
    const isOrderAdmin = user.role === 'order admin';

    if (!isAdmin && !isOrderAdmin) {
      return NextResponse.json({ success: false, error: 'Admin access required' }, { status: 403 });
    }

    return null; // No error, user is authorized
  } catch (error) {
    console.error('Admin auth error:', error);
    return NextResponse.json({ success: false, error: 'Authentication failed' }, { status: 500 });
  }
}

export async function withAdminAuth(
  handler: (request: NextRequest, context?: RouteContext) => Promise<NextResponse>,
) {
  return async (request: NextRequest, context?: RouteContext) => {
    const authError = await requireAdmin(request);
    if (authError) {
      return authError;
    }

    return handler(request, context);
  };
}
