import { randomInt } from 'node:crypto';
import { NextResponse } from 'next/server';
import { sendVerificationEmail } from '@/lib/email';
import Otp, { createOtp, hasRecentOtp } from '@/models/Otp';

export async function POST(request: Request) {
  try {
    const { email: submittedEmail } = await request.json();
    const email = typeof submittedEmail === 'string' ? submittedEmail.toLowerCase().trim() : '';

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: 'Email is required' },
        { status: 400 }
      );
    }

    if (await hasRecentOtp(email)) {
      return NextResponse.json({ error: 'Wait 30 seconds before requesting another code' }, { status: 429 });
    }

    // Generate a 6-digit OTP
    const otp = String(randomInt(100000, 1000000));
    
    // Store OTP in database
    const issuedCode = await createOtp(email, otp);
    
    // Send verification email
    const { success, error } = await sendVerificationEmail(email, otp);
    
    if (!success) {
      await Otp.deleteOne({ _id: issuedCode._id, verified: false });
      return NextResponse.json(
        { error: error || 'Failed to send OTP' },
        { status: 503 }
      );
    }

    return NextResponse.json({ 
      success: true, 
      message: 'OTP sent successfully',
    });

  } catch (error) {
    console.error('Error in send-otp:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
