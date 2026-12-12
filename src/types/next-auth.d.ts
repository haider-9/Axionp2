import { DefaultSession } from 'next-auth';

declare module 'next-auth' {
  interface Session {
    user: {
      id: string;
      isAdmin?: boolean;
      isOrderAdmin?: boolean;
      role?: 'user' | 'admin' | 'order admin' | 'dev admin';
      address?: string | null;
      phone?: string | null;
    } & DefaultSession['user'];
  }

  interface User {
    id: string;
    name?: string | null;
    email?: string | null;
    image?: string | null;
    role: 'user' | 'admin' | 'order admin' | 'dev admin';
    isAdmin?: boolean;
    isOrderAdmin?: boolean;
    address?: string | null;
    phone?: string | null;
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    id: string;
    email?: string | null;
    name?: string | null;
    image?: string | null;
    role: 'user' | 'admin' | 'order admin' | 'dev admin';
    isAdmin: boolean;
    isOrderAdmin?: boolean;
    address?: string | null;
    phone?: string | null;
  }
}
