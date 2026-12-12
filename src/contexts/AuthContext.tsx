'use client';

import { createContext, useContext, useEffect, useRef, ReactNode } from 'react';
import { UserData, useLocalAuth } from '@/hooks/useLocalAuth';
import { invalidateProfileOrders } from '@/hooks/useProfileOrders';

interface AuthContextType {
  user: UserData | null;
  loading: boolean;
  signIn: (email: string, password: string, options?: { otp?: string }) => Promise<{ success: boolean; error?: string }>;
  signOut: () => Promise<void>;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const { user, loading, signIn, signOut, isAuthenticated } = useLocalAuth();

  const previousUserId = useRef<string | undefined>(undefined);
  const userId = user?.id;

  useEffect(() => {
    if (loading) return;
    if (previousUserId.current && previousUserId.current !== userId) {
      invalidateProfileOrders(previousUserId.current);
    }
    previousUserId.current = userId;
  }, [userId, loading]);

  return (
    <AuthContext.Provider value={{ user, loading, signIn, signOut, isAuthenticated }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
