import nodemailer from 'nodemailer';
import { BRAND_BLUE } from './brandColors';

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
  reference: string;
  projectType: string;
  requirements: string[];
  stage: string;
  phone: string;
  city?: string;
  name?: string;
  notes?: string;
}

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

export interface OrderPlacedEmailPayload {
  customerEmail?: string | null;
  orderId: string;
  fullName: string;
  address: string;
  city: string;
  postalCode: string;
  phone: string;
  paymentMethod: string;
  itemsPrice: number;
  discountAmount: number;
  totalPrice: number;
  items: { name: string; quantity: number; price: number }[];
}

export const sendOrderPlacedEmails = async (order: OrderPlacedEmailPayload) => {
  const storeEmail = process.env.EMAIL_USERNAME;
  const fromEmail = process.env.EMAIL_FROM || storeEmail;
  if (!storeEmail || !process.env.EMAIL_PASSWORD || !fromEmail) {
    return { success: false, error: 'Email service is not configured.' };
  }

  const itemRows = order.items
    .map(
      (item) => `
        <tr>
          <td style="padding: 10px 12px; border-bottom: 1px solid #e2e8f0;">${escapeHtml(item.name)}</td>
          <td style="padding: 10px 12px; border-bottom: 1px solid #e2e8f0; text-align: center;">${item.quantity}</td>
          <td style="padding: 10px 12px; border-bottom: 1px solid #e2e8f0; text-align: right;">Rs. ${item.price.toLocaleString('en-PK')}</td>
        </tr>`,
    )
    .join('');
  const safeOrderId = escapeHtml(order.orderId);
  const safeFullName = escapeHtml(order.fullName);
  const safeAddress = escapeHtml(order.address);
  const safeCity = escapeHtml(order.city);
  const safePostalCode = escapeHtml(order.postalCode);
  const safePhone = escapeHtml(order.phone);
  const safePaymentMethod = escapeHtml(order.paymentMethod);
  const safeCustomerEmail = escapeHtml(order.customerEmail || 'Not provided');
  const itemsTable = `
    <table style="width: 100%; border-collapse: collapse; border: 1px solid #e2e8f0; font-size: 14px;">
      <thead><tr><th style="padding: 10px 12px; text-align: left;">Item</th><th style="padding: 10px 12px;">Qty</th><th style="padding: 10px 12px; text-align: right;">Price</th></tr></thead>
      <tbody>${itemRows}</tbody>
    </table>`;
  const totals = `Items: Rs. ${order.itemsPrice.toLocaleString('en-PK')}<br />Discount: Rs. ${order.discountAmount.toLocaleString('en-PK')}<br /><strong>Total: Rs. ${order.totalPrice.toLocaleString('en-PK')}</strong>`;
  const customerText = [
    `Thank you for your order, ${order.fullName}.`,
    `We received order ${order.orderId}.`,
    ...order.items.map((item) => `${item.name} x ${item.quantity} - Rs. ${item.price.toLocaleString('en-PK')}`),
    `Items: Rs. ${order.itemsPrice.toLocaleString('en-PK')}`,
    `Discount: Rs. ${order.discountAmount.toLocaleString('en-PK')}`,
    `Total: Rs. ${order.totalPrice.toLocaleString('en-PK')}`,
    `Ship to: ${order.address}, ${order.city} ${order.postalCode}`,
    `Phone: ${order.phone}`,
    `Payment method: ${order.paymentMethod}`,
  ].join('\n');
  const customerHtml = `
    <div style="font-family: Arial, sans-serif; max-width: 640px; margin: 0 auto; color: #0f172a;">
      <h2 style="color: ${BRAND_BLUE};">Thank you for your order</h2>
      <p>Hi ${safeFullName}, we’ve received your order <strong>${safeOrderId}</strong>.</p>
      ${itemsTable}
      <p>${totals}</p>
      <h3>Shipping details</h3>
      <p>${safeFullName}<br />${safeAddress}<br />${safeCity}, ${safePostalCode}<br />${safePhone}</p>
      <p>Payment method: ${safePaymentMethod}</p>
    </div>`;
  const storeText = [
    `A new order was placed: ${order.orderId}`,
    `Customer: ${order.fullName}`,
    `Email: ${order.customerEmail || 'Not provided'}`,
    ...order.items.map((item) => `${item.name} x ${item.quantity} - Rs. ${item.price.toLocaleString('en-PK')}`),
    `Items: Rs. ${order.itemsPrice.toLocaleString('en-PK')}`,
    `Discount: Rs. ${order.discountAmount.toLocaleString('en-PK')}`,
    `Total: Rs. ${order.totalPrice.toLocaleString('en-PK')}`,
    `Ship to: ${order.address}, ${order.city} ${order.postalCode}`,
    `Phone: ${order.phone}`,
    `Payment method: ${order.paymentMethod}`,
  ].join('\n');
  const storeHtml = `
    <div style="font-family: Arial, sans-serif; max-width: 640px; margin: 0 auto; color: #0f172a;">
      <h2 style="color: ${BRAND_BLUE};">A new order was placed</h2>
      <p>Order <strong>${safeOrderId}</strong> has been submitted.</p>
      <h3>Customer</h3>
      <p>${safeFullName}<br />${safeCustomerEmail}<br />${safePhone}</p>
      ${itemsTable}
      <p>${totals}</p>
      <h3>Shipping address</h3>
      <p>${safeFullName}<br />${safeAddress}<br />${safeCity}, ${safePostalCode}</p>
      <p>Payment method: ${safePaymentMethod}</p>
    </div>`;

  const messages = [
    ...(order.customerEmail
      ? [{ to: order.customerEmail, subject: `Thank you for your order ${order.orderId}`, text: customerText, html: customerHtml }]
      : []),
    { to: storeEmail, subject: `New order placed: ${order.orderId}`, text: storeText, html: storeHtml },
  ];

  try {
    const transporter = getTransporter();
    const results = await Promise.allSettled(
      messages.map((message) => transporter.sendMail({ from: fromEmail, ...message })),
    );
    const failed = results.find((result) => result.status === 'rejected');
    if (failed?.status === 'rejected') throw failed.reason;
    return { success: true };
  } catch (error) {
    console.error('Error sending order emails:', JSON.stringify(error, Object.getOwnPropertyNames(error)));
    return { success: false, error: 'Failed to send order emails.' };
  }
};

export const sendQuotationRequestEmail = async (payload: QuotationRequestPayload) => {
  const fromEmail = process.env.EMAIL_FROM || process.env.EMAIL_USERNAME;
  const toEmail =
    process.env.EMAIL_USERNAME || process.env.EMAIL_FROM || process.env.NEXT_PUBLIC_EMAIL;

  if (!process.env.EMAIL_USERNAME || !process.env.EMAIL_PASSWORD || !fromEmail || !toEmail) {
    return { success: false, error: 'Email service is not configured.' };
  }

  const rows: [string, string][] = [
    ['Reference', payload.reference],
    ['Project type', payload.projectType],
    ['Requirements', payload.requirements.join(', ')],
    ['Project stage', payload.stage],
    ...(payload.name ? [['Name', payload.name] as [string, string]] : []),
    ['Phone / WhatsApp', payload.phone],
    ...(payload.city ? [['City', payload.city] as [string, string]] : []),
    ...(payload.notes ? [['Notes', payload.notes] as [string, string]] : []),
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
    subject: `New Quotation Request ${payload.reference} — ${payload.projectType}`,
    text: textBody,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #0f172a;">
        <h2 style="margin: 0 0 16px; color: ${BRAND_BLUE};">New Quotation Request</h2>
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
