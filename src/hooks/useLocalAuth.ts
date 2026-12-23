import { useEffect, useState } from 'react';
import { signIn as nextAuthSignIn, signOut as nextAuthSignOut, useSession } from 'next-auth/react';
import { isFullAdmin } from '@/lib/roles';

export interface UserData {
  id: string;
  name?: string | null;
  email?: string | null;
  role: 'user' | 'admin' | 'order admin' | 'dev admin';
  image?: string | null;
  isAdmin?: boolean;
  isOrderAdmin?: boolean;
  phone?: string | null;
  address?: string | null;
  city?: string | null;
  postalCode?: string | null;
}

export const useLocalAuth = () => {
  const { data: session } = useSession();
  const sessionUser = session?.user;
  const [resolvedSession, setResolvedSession] = useState<{
    sessionUser: typeof sessionUser;
    user: UserData | null;
  }>();

  useEffect(() => {
    if (session === undefined) return;

    let user: UserData | null = null;
    if (sessionUser) {
      const role = sessionUser.role ?? 'user';
      user = {
        ...sessionUser,
        role,
        isAdmin: isFullAdmin(role),
        isOrderAdmin: role === 'order admin',
      };
    }

    if (user) {
      try {
        user.image = localStorage.getItem(`uploadedAvatarUrl_${user.id}`) || user.image;
      } catch (error) {
        console.error('Failed to read the stored avatar', error);
      }
    }

    setResolvedSession({ sessionUser, user });
  }, [session, sessionUser]);

  const loading = !resolvedSession || resolvedSession.sessionUser !== sessionUser;
  const user = loading ? null : resolvedSession.user;

  const signIn = async (email: string, password: string, options: { otp?: string } = {}) => {
    try {
      // Basic validation
      if (!email || !password) {
        return { success: false, error: 'Please enter both email and password' };
      }

      const result = await nextAuthSignIn('credentials', {
        redirect: false,
        email: email.trim(),
        password: password.trim(),
        ...(options.otp && { otp: options.otp.trim() }),
        callbackUrl: '/',
      });

      if (result?.error) {
        console.error('NextAuth sign in error:', result.error);

        // Map common NextAuth errors to user-friendly messages
        let errorMessage = 'Invalid email or password';

        if (result.error.includes('No account found')) {
          errorMessage = 'No account found with this email';
        } else if (result.error.includes('password')) {
          errorMessage = 'Invalid password';
        } else if (result.error.includes('OTP_REQUIRED')) {
          errorMessage = 'OTP_REQUIRED';
          return { success: false, error: errorMessage };
        } else if (result.error.includes('INVALID_OTP')) {
          errorMessage = 'Invalid or expired OTP. Please try again.';
        } else if (result.error.includes('configuration')) {
          errorMessage = 'Authentication service is not properly configured';
        } else if (result.error.includes('CallbackRouteError')) {
          errorMessage = 'Authentication service error. Please try again later.';
        }

        return { success: false, error: errorMessage };
      }

      if (!result?.ok) {
        return { success: false, error: 'Sign in failed. Please try again.' };
      }

      return { success: true };
    } catch (error) {
      console.error('Sign in error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Sign in failed',
      };
    }
  };

  const signOut = async () => {
    await nextAuthSignOut({ redirect: false });
    
    if (typeof window !== 'undefined') {
      localStorage.removeItem('userData');
      // Clean up any global localStorage keys that might cause cross-user contamination
      localStorage.removeItem('uploadedAvatarUrl');
      // Clear cart on logout
      localStorage.removeItem('cart');
      // Clear wishlist on logout
      localStorage.removeItem('wishlist');
    }

  };

  return {
    user,
    loading,
    signIn,
    signOut,
    isAuthenticated: !!user,
  };
};

export default useLocalAuth;
