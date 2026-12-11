import { NextResponse } from 'next/server';
import { verifyOtp } from '@/models/Otp';

export async function POST(request: Request) {
  try {
    const { email: submittedEmail, otp } = await request.json();
    const email = typeof submittedEmail === 'string' ? submittedEmail.toLowerCase().trim() : '';

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || typeof otp !== 'string' || !/^\d{6}$/.test(otp)) {
      return NextResponse.json(
        { error: 'Email and OTP are required' },
        { status: 400 }
      );
    }

    // Verify OTP against database
    const result = await verifyOtp(email, otp);
    
    if (!result.success) {
      return NextResponse.json(
        { error: result.message },
        { status: 400 }
      );
    }

    return NextResponse.json({ 
      success: true, 
      message: 'OTP verified successfully' 
    });

  } catch (error) {
    console.error('Error in verify-otp:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
