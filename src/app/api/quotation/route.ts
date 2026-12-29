import { randomUUID } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { sendQuotationRequestEmail } from '@/lib/email';

function isValidPhone(value: string) {
  const p = value.replace(/[\s-]/g, '');
  return /^(\+92|0092|92|0)3\d{9}$|^\+(?!92)\d{8,15}$/.test(p);
}

function cleanString(value: unknown, maxLength: number) {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLength);
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
    if (!body) {
      return NextResponse.json(
        { success: false, error: 'Invalid request body.' },
        { status: 400 },
      );
    }

    const projectType = cleanString(body.projectType, 150);
    const stage = cleanString(body.stage, 150);
    const phone = cleanString(body.phone, 40);
    const city = cleanString(body.city, 120);
    const name = cleanString(body.name, 120);
    const notes = cleanString(body.notes, 1000);
    const requirements = Array.isArray(body.requirements)
      ? body.requirements
          .map((item) => cleanString(item, 200))
          .filter(Boolean)
          .slice(0, 20)
      : [];

    if (!projectType || requirements.length === 0 || !stage || !phone) {
      return NextResponse.json(
        { success: false, error: 'Please complete all required quotation fields.' },
        { status: 400 },
      );
    }

    if (!isValidPhone(phone)) {
      return NextResponse.json(
        { success: false, error: 'Enter a valid mobile number, for example 0300 1234567.' },
        { status: 400 },
      );
    }

    const reference = `AX-${randomUUID().slice(0, 8).toUpperCase()}`;
    const result = await sendQuotationRequestEmail({
      reference,
      projectType,
      requirements,
      stage,
      phone,
      city: city || undefined,
      name: name || undefined,
      notes: notes || undefined,
    });

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error || 'Failed to send quotation request.' },
        { status: 500 },
      );
    }

    return NextResponse.json({
      success: true,
      reference,
      message: 'Quotation request sent. Our team will contact you shortly.',
    });
  } catch (error) {
    console.error('Error processing quotation request:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to send quotation request. Please try again.' },
      { status: 500 },
    );
  }
}
