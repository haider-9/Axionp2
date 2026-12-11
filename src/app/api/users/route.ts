import { auth } from '@/lib/auth';
import { requireAdmin, unauthorized } from '@/lib/adminAuth';
import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import { User } from '@/models/User';
import Admin from '@/models/Admin';
import bcrypt from 'bcryptjs';
export async function GET() {
  const authError = await requireAdmin();
  if (authError) return authError;

  try {
    await dbConnect();
    const users = await User.find({}).select('name email phone address avatar role createdAt').sort({ createdAt: -1 });

    return NextResponse.json({
      success: true,
      data: users.map((user) => user.toObject()),
    });
  } catch (error) {
    console.error('Error fetching users:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch users' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const authError = await requireAdmin();
  if (authError) return authError;

  try {
    await dbConnect();
    const formData = await request.formData();

    const hashedPassword = await bcrypt.hash(formData.get('password') as string, 12);

    const userData = {
      name: formData.get('name'),
      email: formData.get('email'),
      password: hashedPassword,
      role: 'user',
      isAdmin: false,
    };

    const user = await User.create(userData);

    // Don't return the password in the response
    const userResponse = user.toObject();
    delete userResponse.password;

    return NextResponse.json({
      success: true,
      data: userResponse,
    });
  } catch (error) {
    console.error('Error creating user:', error);
    return NextResponse.json({ success: false, error: 'Failed to create user' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return unauthorized();
  const userId = session.user.id;

  try {
    const { name, phone, address, avatar } = await request.json();
    const updateData = { name, phone, address, avatar };
    if (Object.values(updateData).some((value) => value !== undefined && typeof value !== 'string')) {
      return NextResponse.json({ success: false, error: 'Invalid profile fields' }, { status: 400 });
    }
    await dbConnect();

    // Try to find and update in User model first
    let user = await User.findByIdAndUpdate(userId, updateData, {
      new: true,
      runValidators: true,
    });

    // If not found in User model, try Admin model
    if (!user) {
      user = await Admin.findByIdAndUpdate(userId, updateData, {
        new: true,
        runValidators: true,
      });
    }

    if (!user) {
      return NextResponse.json({ success: false, error: 'User not found' }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      data: { id: user.id, name: user.name, email: user.email, avatar: user.avatar },
    });
  } catch (error) {
    console.error('Error updating user:', error);
    return NextResponse.json({ success: false, error: 'Failed to update user' }, { status: 500 });
  }
}
