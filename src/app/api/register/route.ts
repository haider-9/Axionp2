import { NextResponse } from 'next/server';
import * as bcrypt from 'bcryptjs';
import clientPromise from '@/lib/mongodb';
import { consumeVerifiedOtp } from '@/models/Otp';

interface RegisterData {
  email: string;
  password: string;
  name: string;
  otp?: string;
  avatar?: {
    url: string;
    publicId?: string;
  };
}

export async function POST(request: Request) {
  try {
    const { email: submittedEmail, password, name, otp, avatar }: RegisterData =
      await request.json();

    const email = typeof submittedEmail === 'string' ? submittedEmail.trim().toLowerCase() : '';

    if (typeof email !== 'string' || typeof password !== 'string' || typeof name !== 'string' || !name.trim() || password.length < 8 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return NextResponse.json(
        { error: 'Email, password, and name are required' },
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
      emailVerified: true,
      isActive: true,
    };

    const customer = {
      ...userData,
      role: 'user',
      wishlist: [],
      addresses: [],
    };
    if (!await consumeVerifiedOtp(email, otp)) {
      return NextResponse.json({ error: 'Verify your email with a valid OTP before registering' }, { status: 400 });
    }

    const result = await db.collection('users').insertOne(customer);
    const { password: _, ...userWithoutPassword } = customer;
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
