import { NextResponse } from 'next/server';
import { sendVerificationEmail } from '@/lib/email';
import { createOtp } from '@/models/Otp';

export async function POST(request: Request) {
  try {
    const { email } = await request.json();

    if (!email) {
      return NextResponse.json(
        { error: 'Email is required' },
        { status: 400 }
      );
    }

    // Generate a 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    
    // Store OTP in database
    await createOtp(email, otp);
    
    // Send verification email
    const { success, error } = await sendVerificationEmail(email, otp);
    
    if (!success) {
      return NextResponse.json(
        { error: error || 'Failed to send OTP' },
        { status: 500 }
      );
    }

    // In development, return the OTP for testing
    return NextResponse.json({ 
      success: true, 
      message: 'OTP sent successfully',
      // Only include OTP in development for testing
      ...(process.env.NODE_ENV === 'development' && { otp })
    });

  } catch (error) {
    console.error('Error in send-otp:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
