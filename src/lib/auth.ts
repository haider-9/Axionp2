import { isFullAdmin, isStaff } from '@/lib/roles';
import NextAuth, { getServerSession, type AuthOptions, DefaultSession } from 'next-auth';
import { signIn as nextSignIn, signOut as nextSignOut } from 'next-auth/react';
import CredentialsProvider from 'next-auth/providers/credentials';
import GoogleProvider from 'next-auth/providers/google';
import { Document, Types } from 'mongoose';
import { MongoDBAdapter } from '@next-auth/mongodb-adapter';
import bcrypt from 'bcryptjs';

import dbConnect from '@/lib/db';
import clientPromise from '@/lib/mongodb';
import { User } from '@/models/User';
import Admin from '@/models/Admin';

interface AdminDocument extends Document {
  email: string;
  password: string;
  role: 'admin' | 'order admin' | 'dev admin';
  avatar?: string;
  _id: Types.ObjectId;
}

interface UserData {
  id: string;
  name?: string | null;
  email?: string | null;
  role: 'user' | 'admin' | 'order admin' | 'dev admin';
  address?: string | null;
  phone?: string | null;
  image?: string | null;
  isAdmin?: boolean;
  isOrderAdmin?: boolean;
}

declare module 'next-auth' {
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  interface User extends UserData {}
  interface Session extends DefaultSession {
    user: UserData;
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    id: string;
    role: 'user' | 'admin' | 'order admin' | 'dev admin';
    isAdmin: boolean;
    isOrderAdmin?: boolean;
    // Include common NextAuth fields to satisfy strong typing when copying to session
    email?: string | null;
    name?: string | null;
    image?: string | null;
  }
}

// Ensure we have a valid MongoDB connection
if (!process.env.MONGODB_URI) {
  throw new Error('MONGODB_URI environment variable is not set');
}

export const authOptions: AuthOptions = {
  adapter: MongoDBAdapter(clientPromise, {
    databaseName: process.env.MONGODB_DB || 'axion',
  }),
  providers: [
    // GoogleProvider({
    //   clientId: process.env.GOOGLE_CLIENT_ID!,
    //   clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    //   profile(profile) {
    //     return {
    //       id: profile.sub,
    //       name: profile.name,
    //       email: profile.email,
    //       image: profile.picture,
    //       role: 'user', // Default role for Google users
    //       isAdmin: false,
    //     };
    //   },
    // }),
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials): Promise<import('next-auth').User | null> {
        const email = credentials?.email;
        const password = credentials?.password;
        if (typeof email !== 'string' || typeof password !== 'string' || !email || !password) {
          throw new Error('Email and password are required');
        }

        await dbConnect();

        // Try finding user in normal users
        interface DbUser {
          _id: { toString(): string };
          email: string;
          name?: string;
          address?: string;
          phone?: string;
          password: string;
          avatar?: string;
          role?: 'user' | 'admin' | 'order admin' | 'dev admin';
        }

        let userDoc = (await User.findOne({ email })
          .select('+password +avatar')
          .lean()) as unknown as DbUser | null;

        // If not found, try admins
        let role: 'user' | 'admin' | 'order admin' | 'dev admin' = 'user';
        if (!userDoc) {
          const adminDoc = await Admin.findOne({ email })
            .select('+password +avatar')
            .lean<AdminDocument>();
          if (adminDoc) {
            userDoc = adminDoc as unknown as DbUser;
            // Use the role from the admin document, default to 'admin' if not set
            role = adminDoc.role || 'admin';
          }
        }

        if (!userDoc) {
          throw new Error('No account found with this email');
        }

        const isPasswordValid = await bcrypt.compare(password, userDoc.password);
        if (!isPasswordValid) {
          throw new Error('Invalid email or password');
        }

        return {
          id: userDoc._id.toString(),
          email: userDoc.email,
          name: userDoc.name || undefined,
          role: role as 'user' | 'admin' | 'order admin' | 'dev admin',
          image: userDoc.avatar || null,
          address: userDoc.address || undefined,
          phone: userDoc.phone || undefined,

          isAdmin: role === 'admin',
          isOrderAdmin: role === 'order admin',
        };
      },
    }),
  ],
  session: {
    strategy: 'jwt' as const,
  },
  pages: {
    signIn: '/login',
    error: '/login', // Redirect back to login on error
    signOut: '/login',
    verifyRequest: '/login',
    newUser: '/signup',
  },
  logger: {
    error(code) {
      console.error('Auth error:', code);
    },
    warn(code) {
      console.warn('Auth warning:', code);
    },
    debug(code) {
      console.log('Auth debug:', code);
    },
  },

  callbacks: {
    async jwt({ token, user, trigger }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
        // Include all user data in the token
        if (user.email) token.email = user.email;
        if (user.name) token.name = user.name;
        if (user.image) token.image = user.image;
        if (user.address) token.address = user.address;
        if (user.phone) token.phone = user.phone;
      }
      if (isStaff(token.role)) {
        await dbConnect();
        const admin = await Admin.findById(token.id).select('role').lean<{ role?: typeof token.role }>();
        token.role = admin ? admin.role ?? token.role : 'user';
      }

      if (trigger === 'update' && token.id) {
        await dbConnect();
        const fields = 'name phone address avatar';
        type Profile = Pick<UserData, 'name' | 'phone' | 'address'> & { avatar?: string };
        const profile = await User.findById(token.id).select(fields).lean<Profile>()
          ?? await Admin.findById(token.id).select(fields).lean<Profile>();
        if (profile) {
          token.name = profile.name ?? null;
          token.phone = profile.phone ?? null;
          token.address = profile.address ?? null;
          token.image = profile.avatar ?? null;
        }
      }

      token.isAdmin = isFullAdmin(token.role);
      token.isOrderAdmin = token.role === 'order admin';
      token.isDevAdmin = token.role === 'dev admin';
      return token;
    },
    async session({
      session,
      token,
    }: {
      session: import('next-auth').Session;
      token: import('next-auth/jwt').JWT;
    }) {
      if (session.user) {
        session.user.id = token.id;
        session.user.role = token.role;
        session.user.isAdmin = token.isAdmin;
        session.user.isOrderAdmin = token.isOrderAdmin;
        // Ensure we have the user's name and email in session
        if (typeof token.email === 'string') session.user.email = token.email;
        if (token.name !== undefined) session.user.name = token.name;
        if (token.image !== undefined) session.user.image = token.image;
        session.user.address = token.address;
        session.user.phone = token.phone;
      }
      return session;
    },
  },
  secret: process.env.NEXTAUTH_SECRET,
  // Enable debug logs in development
  debug: process.env.NODE_ENV === 'development',
  // Use secure cookies in production
  cookies: {
    sessionToken: {
      name:
        process.env.NODE_ENV === 'production'
          ? `__Secure-next-auth.session-token`
          : `next-auth.session-token`,
      options: {
        httpOnly: true,
        sameSite: 'lax' as const,
        path: '/',
        secure: process.env.NODE_ENV === 'production',
      },
    },
  },
};

const handler = NextAuth(authOptions);

export const handlers = handler;
export const auth = () => getServerSession(authOptions);
export const signIn = nextSignIn;
export const signOut = nextSignOut;
