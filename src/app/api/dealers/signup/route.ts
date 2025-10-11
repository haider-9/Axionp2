import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const body = await req.json();

    // TODO: persist to database or forward to CRM / email
    console.log('Dealer signup received:', body);

    return NextResponse.json({ success: true, message: 'Received' });
  } catch (err) {
    console.error('Dealer signup error', err);
    return NextResponse.json({ success: false, error: 'Invalid request' }, { status: 400 });
  }
}
