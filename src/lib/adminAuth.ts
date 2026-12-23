import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';

import { isFullAdmin, isStaff } from '@/lib/roles';

export { isFullAdmin, isStaff } from '@/lib/roles';

export function unauthorized() {
  return NextResponse.json({ success: false, error: 'Authentication required' }, { status: 401 });
}

export function forbidden() {
  return NextResponse.json({ success: false, error: 'Access denied' }, { status: 403 });
}

export async function requireAdmin() {
  const session = await auth();
  if (!session?.user?.id) return unauthorized();
  return isFullAdmin(session.user.role) ? null : forbidden();
}

export async function requireStaff() {
  const session = await auth();
  if (!session?.user?.id) return unauthorized();
  return isStaff(session.user.role) ? null : forbidden();
}
