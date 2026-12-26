import { z } from 'zod';
import { conflict, writeFailure } from '@/lib/serviceWrites';
import { NextResponse } from 'next/server';
import { revalidatePath, revalidateTag } from 'next/cache';
import dbConnect from '@/lib/db';
import ServiceSettings from '@/models/ServiceSettings';
import { requireAdmin } from '@/lib/adminAuth';
import { defaultServiceIcons, defaultServiceStandards, defaultWhyChooseUs } from '@/lib/serviceSettings';

type ServiceSettingsRecord = {
  updatedAt?: Date;
  standards?: typeof defaultServiceStandards;
  whyChooseUs?: typeof defaultWhyChooseUs;
  icons?: typeof defaultServiceIcons;
};

const field = (max: number) => z.string().trim().min(1).max(max);
const settingsSchema = z.object({
  revision: z.string().datetime().nullable(),
  standards: z.array(z.object({ icon: field(100), title: field(100), text: field(300) })).length(4),
  whyChooseUs: z.array(z.object({ title: field(160), text: field(300) })).min(3).max(4),
  icons: z.array(z.object({ name: field(100), svg: z.string().trim().max(10000).default('') })).min(1).max(24),
});

export async function GET() {
  try {
    await dbConnect();
    const settings = await ServiceSettings.findOne({ key: 'global' }).lean<ServiceSettingsRecord | null>();
    return NextResponse.json({
      success: true,
      data: {
        revision: settings?.updatedAt ?? null,
        standards: settings?.standards?.length ? settings.standards : defaultServiceStandards,
        whyChooseUs: settings?.whyChooseUs?.length ? settings.whyChooseUs : defaultWhyChooseUs,
        icons: settings?.icons?.length ? settings.icons : defaultServiceIcons,
      },
    });
  } catch (error) {
    console.error('Error fetching service settings:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch service settings' }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  const authError = await requireAdmin();
  if (authError) return authError;

  try {
    const { revision, ...data } = settingsSchema.parse(await request.json().catch(() => null));
    await dbConnect();
    const saved = await ServiceSettings.findOneAndUpdate(
      { key: 'global', updatedAt: revision },
      { $set: data },
      { new: true, upsert: revision === null, runValidators: true, setDefaultsOnInsert: true },
    ).lean<ServiceSettingsRecord | null>();
    if (!saved) return conflict();
    revalidateTag('cms-service-settings', { expire: 0 });
    revalidatePath('/services', 'layout');
    revalidatePath('/admin/services', 'layout');
    return NextResponse.json({ success: true, data: { ...data, revision: saved.updatedAt } });
  } catch (error) {
    if (error && typeof error === 'object' && 'code' in error && error.code === 11000) return conflict();
    return writeFailure(error);
  }
}
