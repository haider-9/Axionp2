import nodemailer from 'nodemailer';

const getTransporter = () =>
  nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USERNAME,
      pass: process.env.EMAIL_PASSWORD,
    },
  });

export const sendPasswordResetEmail = async (email: string, token: string) => {
  const resetUrl = `${process.env.NEXTAUTH_URL}/reset-password?token=${token}`;
  
  const mailOptions = {
    from: process.env.EMAIL_FROM || 'no-reply@axion.com',
    to: email,
    subject: 'Password Reset Request',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2>Password Reset Request</h2>
        <p>You requested a password reset for your account.</p>
        <p>Click the button below to reset your password:</p>
        <a href="${resetUrl}" style="display: inline-block; padding: 10px 20px; border-radius: 4px; margin: 20px 0;">
          Reset Password
        </a>
        <p>Or copy and paste this link into your browser:</p>
        <p>${resetUrl}</p>
        <p>This link will expire in 1 hour.</p>
        <p>If you didn't request this, please ignore this email.</p>
      </div>
    `,
  };

  try {
    await getTransporter().sendMail(mailOptions);
    return { success: true };
  } catch (error) {
    console.error('Error sending email:', JSON.stringify(error, Object.getOwnPropertyNames(error)));
    return { success: false, error: 'Failed to send reset email' };
  }
};

export const sendVerificationEmail = async (email: string, otp: string) => {
  const mailOptions = {
    from: process.env.EMAIL_FROM || 'no-reply@axion.com',
    to: email,
    subject: 'Verify Your Email - Axion',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2>Email Verification</h2>
        <p>Thank you for registering with Axion. Please use the following OTP to verify your email address:</p>
        <div style="font-size: 24px; font-weight: bold; letter-spacing: 2px; margin: 20px 0; padding: 10px; display: inline-block; border-radius: 4px;">
          ${otp}
        </div>
        <p>This OTP will expire in 10 minutes.</p>
        <p>If you didn't request this, please ignore this email.</p>
      </div>
    `,
  };

  try {
    await getTransporter().sendMail(mailOptions);
    return { success: true };
  } catch (error) {
    console.error('Error sending verification email:', JSON.stringify(error, Object.getOwnPropertyNames(error)));
    return { success: false, error: 'Failed to send verification email' };
  }
};

export interface QuotationRequestPayload {
  projectType: string;
  requirements: string[];
  stage: string;
  phone: string;
  city?: string;
}

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

export const sendQuotationRequestEmail = async (payload: QuotationRequestPayload) => {
  const fromEmail = process.env.EMAIL_FROM || process.env.EMAIL_USERNAME;
  const toEmail =
    process.env.EMAIL_USERNAME || process.env.EMAIL_FROM || process.env.NEXT_PUBLIC_EMAIL;

  if (!process.env.EMAIL_USERNAME || !process.env.EMAIL_PASSWORD || !fromEmail || !toEmail) {
    return { success: false, error: 'Email service is not configured.' };
  }

  const rows: [string, string][] = [
    ['Project type', payload.projectType],
    ['Requirements', payload.requirements.join(', ')],
    ['Project stage', payload.stage],
    ['Phone / WhatsApp', payload.phone],
    ...(payload.city ? [['City', payload.city] as [string, string]] : []),
  ];

  const htmlRows = rows
    .map(
      ([label, value]) => `
        <tr>
          <td style="padding: 10px 12px; border-bottom: 1px solid #e2e8f0; color: #475569; font-weight: 600; width: 160px; vertical-align: top;">${escapeHtml(label)}</td>
          <td style="padding: 10px 12px; border-bottom: 1px solid #e2e8f0; color: #0f172a; vertical-align: top;">${escapeHtml(value)}</td>
        </tr>`,
    )
    .join('');

  const textBody = [
    'New quotation request from the Services page:',
    '',
    ...rows.map(([label, value]) => `${label}: ${value}`),
  ].join('\n');

  const mailOptions = {
    from: fromEmail,
    to: toEmail,
    subject: `New Quotation Request — ${payload.projectType}`,
    text: textBody,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #0f172a;">
        <h2 style="margin: 0 0 16px; color: #073952;">New Quotation Request</h2>
        <p style="margin: 0 0 16px; font-size: 14px; color: #475569;">
          Submitted via the Axion Lights Services page.
        </p>
        <table style="width: 100%; border-collapse: collapse; border: 1px solid #e2e8f0; font-size: 14px;">
          ${htmlRows}
        </table>
      </div>
    `,
  };

  try {
    await getTransporter().sendMail(mailOptions);
    return { success: true };
  } catch (error) {
    console.error(
      'Error sending quotation email:',
      JSON.stringify(error, Object.getOwnPropertyNames(error)),
    );
    return { success: false, error: 'Failed to send quotation request email.' };
  }
};
