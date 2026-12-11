import Admin from '@/models/Admin';
import { consumeVerifiedOtp } from '@/models/Otp';
import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import dbConnect from '@/lib/db';
import { User } from '@/models/User';

export async function POST(request: NextRequest) {
  try {
    await dbConnect();

    // Check Content-Type header
    const contentType = request.headers.get('content-type');
    if (!contentType || !contentType.includes('application/json')) {
      return NextResponse.json(
        { success: false, error: 'Content-Type must be application/json' },
        { status: 400 }
      );
    }

    let body;
    try {
      const rawText = await request.text();
      if (!rawText) {
        return NextResponse.json(
          { success: false, error: 'Request body is empty' },
          { status: 400 }
        );
      }
      body = JSON.parse(rawText);
    } catch (parseError) {
      console.error('JSON parse error:', parseError);
      return NextResponse.json(
        { success: false, error: 'Invalid JSON in request body' },
        { status: 400 }
      );
    }

    const { name, email: submittedEmail, password, avatar, otp } = body;
    const email = typeof submittedEmail === 'string' ? submittedEmail.trim().toLowerCase() : '';

    // Validate required fields
    if (typeof name !== 'string' || !name.trim() || !email || typeof password !== 'string') {
      return NextResponse.json(
        { success: false, error: 'Name, email, and password are required' },
        { status: 400 }
      );
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { success: false, error: 'Please enter a valid email address' },
        { status: 400 }
      );
    }

    // Validate password length
    if (password.length < 6) {
      return NextResponse.json(
        { success: false, error: 'Password must be at least 6 characters long' },
        { status: 400 }
      );
    }

    // Check if user already exists
    const [existingUser, existingAdmin] = await Promise.all([User.exists({ email }), Admin.exists({ email })]);
    if (existingUser || existingAdmin) {
      return NextResponse.json(
        { success: false, error: 'An account with this email already exists' },
        { status: 409 }
      );
    }

    // Hash password
    const saltRounds = 12;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    const otpRequired = process.env.NEXT_PUBLIC_OTP_ENABLED === 'true';
    if (otpRequired && !await consumeVerifiedOtp(email, otp)) {
      return NextResponse.json({ success: false, error: 'Verify your email with a valid OTP before signing up' }, { status: 400 });
    }

    // Create user data object
    const userData = {
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password: hashedPassword,
      isAdmin: false, // Always false for signup endpoint
      role: 'user',
      ...(avatar && { avatar })
    };

    // Create new user
    const newUser = new User(userData);
    const savedUser = await newUser.save();

    // Remove password from response
    const userResponse = {
      id: savedUser._id,
      name: savedUser.name,
      email: savedUser.email,
      role: savedUser.role,
      isAdmin: false,
      avatar: savedUser.avatar,
      createdAt: savedUser.createdAt
    };

    return NextResponse.json({
      success: true,
      message: 'Account created successfully',
      user: userResponse
    }, { status: 201 });

  } catch (error) {
    console.error('Signup error:', error);
    
    // Handle duplicate key error (in case of race condition)
    if (error instanceof Error && 'code' in error && error.code === 11000) {
      return NextResponse.json(
        { success: false, error: 'An account with this email already exists' },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { success: false, error: 'Failed to create account. Please try again.' },
      { status: 500 }
    );
  }
}
