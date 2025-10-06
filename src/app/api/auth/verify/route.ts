import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';

export async function GET(request: NextRequest) {
  console.log(request)
  try {
    const session = await auth();
    
    if (!session?.user) {
      return NextResponse.json({ 
        authenticated: false, 
        user: null 
      });
    }

    const user = session.user;
    
    // Return verified user data from server session, not localStorage
    const verifiedUser = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role || 'user',
      isAdmin: user.isAdmin || user.role === 'admin' || user.role === 'dev admin',
      isOrderAdmin: user.role === 'order admin',
      image: user.image,
      address: user.address,
    };

    return NextResponse.json({ 
      authenticated: true, 
      user: verifiedUser 
    });
  } catch (error) {
    console.error('Auth verification error:', error);
    return NextResponse.json({ 
      authenticated: false, 
      user: null 
    }, { status: 500 });
  }
}