import { NextResponse } from 'next/server';
import * as bcrypt from 'bcryptjs';
import clientPromise from '@/lib/mongodb';
import { isOtpVerified } from '@/models/Otp';

interface RegisterData {
  email: string;
  password: string;
  name: string;
  otp?: string;
  otpVerified?: boolean;
  isAdmin?: boolean;
  avatar?: {
    url: string;
    publicId?: string;
  };
}

export async function POST(request: Request) {
  try {
    const { email, password, name, otpVerified, isAdmin, avatar }: RegisterData =
      await request.json();

    if (!email || !password || !name) {
      return NextResponse.json(
        { error: 'Email, password, and name are required' },
        { status: 400 },
      );
    }

    // Verify that OTP has been verified for this email
    if (!otpVerified) {
      return NextResponse.json(
        { error: 'Email verification is required. Please verify your email with OTP.' },
        { status: 400 },
      );
    }

    // Double-check OTP verification status in database
    const emailVerified = await isOtpVerified(email);
    if (!emailVerified) {
      return NextResponse.json(
        { error: 'Email verification not found or expired. Please verify your email again.' },
        { status: 400 },
      );
    }

    // Continue with user registration
    const registrationTime = new Date();

    const client = await clientPromise;
    const db = client.db();

    // Check if user already exists in either users or admins collection
    const [existingUser, existingAdmin] = await Promise.all([
      db.collection('users').findOne({ email }),
      db.collection('admins').findOne({ email }),
    ]);

    if (existingUser || existingAdmin) {
      return NextResponse.json({ error: 'User with this email already exists' }, { status: 400 });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);
    // Prepare user data
    const userData = {
      name,
      email,
      password: hashedPassword,
      avatar: avatar || null,
      createdAt: registrationTime,
      updatedAt: registrationTime,
      emailVerified: false,
      isActive: true,
    };

    let result;

    if (isAdmin) {
      // Create admin user
      result = await db.collection('admins').insertOne({
        ...userData,
        role: 'admin',
        permissions: ['read', 'write', 'delete', 'manage_users', 'manage_products'],
        lastActive: registrationTime,
      });
    } else {
      // Create regular user
      result = await db.collection('users').insertOne({
        ...userData,
        role: 'user',
        wishlist: [],
        addresses: [],
      });
    }

    // Return user data without password
    const { password: _, ...userWithoutPassword } = userData;
    console.log(_);
    return NextResponse.json({
      success: true,
      user: {
        id: result.insertedId,
        ...userWithoutPassword,
      },
    });
  } catch (error) {
    console.error('Registration error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
