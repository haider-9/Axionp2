import { NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';
import type { NextRequest } from 'next/server';

const protectedRoutes = ['/profile', '/checkout', '/orders'];
const adminRoutes = ['/dashboard', '/admin'];

export async function middleware(request: NextRequest) {
  const token = await getToken({ req: request });
  const { pathname } = request.nextUrl;

  // Redirect to login if trying to access protected route without authentication
  if (protectedRoutes.some(route => pathname.startsWith(route)) && !token) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('callbackUrl', pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Check admin routes access
  if (adminRoutes.some(route => pathname.startsWith(route))) {
    if (!token) {
      const loginUrl = new URL('/login', request.url);
      loginUrl.searchParams.set('callbackUrl', pathname);
      return NextResponse.redirect(loginUrl);
    }

    // Verify admin privileges from JWT token
    const isAdmin = token.isAdmin || 
                   token.role === 'admin' || 
                   token.role === 'dev admin';
    const isOrderAdmin = token.role === 'order admin';

    // Block access to admin routes for non-admin users
    if (!isAdmin && !isOrderAdmin) {
      return NextResponse.redirect(new URL('/', request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/profile/:path*', 
    '/checkout/:path*', 
    '/orders/:path*',
    '/dashboard/:path*',
    '/admin/:path*',
  ],
};
