import mongoose, { Document, Model } from 'mongoose';
import dbConnect from '@/lib/db';

// Define the interface for the OTP document
interface IOtp extends Document {
  email: string;
  code: string;
  expiresAt: Date;
  verified: boolean;
  attempts: number;
  createdAt: Date;
  updatedAt: Date;
}

// Define the schema
const otpSchema = new mongoose.Schema<IOtp>(
  {
    email: {
      type: String,
      required: true,
      lowercase: true,
      index: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please use a valid email address.']
    },
    code: {
      type: String,
      required: true,
      minlength: 4,
      maxlength: 8
    },
    expiresAt: {
      type: Date,
      required: true,
      index: { expires: 0 } // TTL index for automatic cleanup
    },
    attempts: { type: Number, default: 0 },
    verified: {
      type: Boolean,
      required: true,
      default: false
    }
  },
  {
    timestamps: true, // Automatically add createdAt and updatedAt
    toJSON: {
      transform: function (doc, ret) {
        return ret;
      }
    },
    toObject: {
      transform: function (doc, ret) {
        return ret;
      }
    }
  }
);

// Create a compound index for faster lookups
otpSchema.index(
  { email: 1, code: 1, verified: 1, expiresAt: 1 },
  { unique: true, partialFilterExpression: { verified: false } }
);

// Create the model if it doesn't exist
const Otp: Model<IOtp> = mongoose.models.Otp || mongoose.model<IOtp>('Otp', otpSchema);

// Create OTP
export const createOtp = async (email: string, code: string, expiresInMinutes = 10): Promise<IOtp> => {
  await dbConnect();
  
  // Remove any existing OTPs for this email
  await Otp.deleteMany({ email });
  
  const expiresAt = new Date(Date.now() + expiresInMinutes * 60 * 1000);
  
  const otp = new Otp({
    email: email.toLowerCase(),
    code, // In production, you might want to hash this
    expiresAt,
    verified: false
  });
  
  return otp.save();
};

// Verify OTP
export const verifyOtp = async (email: string, code: string) => {
  await dbConnect();
  
  const otp = await Otp.findOneAndUpdate(
    {
      email,
      verified: false,
      expiresAt: { $gt: new Date() },
      $or: [{ attempts: { $lt: 5 } }, { attempts: { $exists: false } }],
    },
    { $inc: { attempts: 1 } },
    { new: true, sort: { createdAt: -1 } }
  );

  const verified = otp?.code === code && await Otp.updateOne(
    { _id: otp._id, verified: false, expiresAt: { $gt: new Date() } },
    { $set: { verified: true } }
  );

  if (!verified || verified.modifiedCount !== 1) {
    return { success: false, message: 'Invalid or expired OTP. Please request a new one.' };
  }
  return { success: true, message: 'OTP verified successfully' };
};

export async function consumeVerifiedOtp(email: string, code: unknown): Promise<boolean> {
  if (typeof code !== 'string' || !/^\d{6}$/.test(code)) return false;

  await dbConnect();
  const otp = await Otp.findOneAndDelete({
    email,
    code,
    verified: true,
    expiresAt: { $gt: new Date() },
  });
  return Boolean(otp);
}

export async function hasRecentOtp(email: string): Promise<boolean> {
  await dbConnect();
  return Boolean(await Otp.exists({ email, createdAt: { $gt: new Date(Date.now() - 30_000) } }));
}

export default Otp;
