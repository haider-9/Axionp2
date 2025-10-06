import { NextRequest, NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';

type RouteContext = {
  params?: Record<string, string>;
};

export async function requireAdmin(request: NextRequest) {
  try {
    // Use JWT token verification instead of session for API routes
    const token = await getToken({ req: request });

    if (!token) {
      return NextResponse.json(
        { success: false, error: 'Authentication required' },
        { status: 401 },
      );
    }

    const isAdmin = token.isAdmin || token.role === 'admin' || token.role === 'dev admin';
    const isOrderAdmin = token.role === 'order admin';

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
