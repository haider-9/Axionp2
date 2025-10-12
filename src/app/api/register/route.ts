import { NextResponse } from 'next/server';
import * as bcrypt from 'bcryptjs';
import clientPromise from '@/lib/mongodb';

// In-memory store for OTPs (in production, use Redis or database)
const otpStore = new Map<string, { otp: string; expiresAt: Date }>();

interface RegisterData {
  email: string;
  password: string;
  name: string;
  otp: string;
  isAdmin?: boolean;
  avatar?: {
    url: string;
    publicId?: string;
  };
}

// API to verify OTP
const OTP_VALID_MINUTES = 10;

export async function POST(request: Request) {
  try {
    const { email, password, name, otp, isAdmin, avatar }: RegisterData = await request.json();

    if (!email || !password || !name || !otp) {
      return NextResponse.json(
        { error: 'Email, password, name, and OTP are required' },
        { status: 400 }
      );
    }

    // Verify OTP
    const otpData = otpStore.get(email);
    const currentTime = new Date();
    
    if (!otpData) {
      return NextResponse.json(
        { error: 'No OTP found for this email. Please request a new one.' },
        { status: 400 }
      );
    }

    if (otpData.otp !== otp) {
      return NextResponse.json(
        { error: 'Invalid OTP. Please check and try again.' },
        { status: 400 }
      );
    }

    if (currentTime > otpData.expiresAt) {
      otpStore.delete(email);
      return NextResponse.json(
        { error: 'OTP has expired. Please request a new one.' },
        { status: 400 }
      );
    }

    // Clear the OTP after successful verification
    otpStore.delete(email);
    
    // Continue with user registration
    const registrationTime = new Date();

    const client = await clientPromise;
    const db = client.db();
    
    // Check if user already exists in either users or admins collection
    const [existingUser, existingAdmin] = await Promise.all([
      db.collection('users').findOne({ email }),
      db.collection('admins').findOne({ email })
    ]);

    if (existingUser || existingAdmin) {
      return NextResponse.json(
        { error: 'User with this email already exists' },
        { status: 400 }
      );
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
      isActive: true
    };

    let result;
    
    if (isAdmin) {
      // Create admin user
      result = await db.collection('admins').insertOne({
        ...userData,
        role: 'admin',
        permissions: ['read', 'write', 'delete', 'manage_users', 'manage_products'],
        lastActive: registrationTime
      });
    } else {
      // Create regular user
      result = await db.collection('users').insertOne({
        ...userData,
        role: 'user',
        wishlist: [],
        addresses: []
      });
    }

    // Return user data without password
    const { password: _, ...userWithoutPassword } = userData;
    console.log(_);
    return NextResponse.json({
      success: true,
      user: {
        id: result.insertedId,
        ...userWithoutPassword
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
