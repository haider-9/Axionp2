import { NextResponse } from 'next/server';
import { revalidatePath, revalidateTag } from 'next/cache';
import dbConnect from '@/lib/db';
import ServiceSettings from '@/models/ServiceSettings';
import { requireAdmin } from '@/lib/adminAuth';
import { defaultServiceIcons, defaultServiceStandards, defaultWhyChooseUs } from '@/lib/serviceSettings';

type ServiceSettingsRecord = {
  standards?: typeof defaultServiceStandards;
  whyChooseUs?: typeof defaultWhyChooseUs;
  icons?: typeof defaultServiceIcons;
};

function records(value: unknown, keys: string[], maximum: number) {
  if (!Array.isArray(value)) return [];
  return value.slice(0, maximum).flatMap((record) => {
    if (!record || typeof record !== 'object') return [];
    const item = record as Record<string, unknown>;
    const output: Record<string, string> = {};
    for (const key of keys) {
      output[key] = typeof item[key] === 'string' ? (item[key] as string).trim().slice(0, key === 'svg' ? 10000 : 300) : '';
    }
    return keys.filter((key) => key !== 'svg').every((key) => output[key]) ? [output] : [];
  });
}

export async function GET() {
  try {
    await dbConnect();
    const settings = await ServiceSettings.findOne({ key: 'global' }).lean<ServiceSettingsRecord | null>();
    return NextResponse.json({
      success: true,
      data: {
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
    const body = await request.json() as Record<string, unknown>;
    const standards = records(body.standards, ['icon', 'title', 'text'], 4);
    const whyChooseUs = records(body.whyChooseUs, ['title', 'text'], 4);
    const icons = records(body.icons, ['name', 'svg'], 24);
    if (standards.length !== 4 || whyChooseUs.length < 3 || whyChooseUs.length > 4 || icons.length < 1) {
      return NextResponse.json({ success: false, error: 'Provide four standards, three or four reasons, and at least one icon.' }, { status: 400 });
    }
    if (standards.some((item) => item.title.length > 100 || item.text.length > 300)) {
      return NextResponse.json({ success: false, error: 'Standard titles must be 100 characters or fewer and text must be 300 characters or fewer.' }, { status: 400 });
    }
    await dbConnect();
    const saved = await ServiceSettings.findOneAndUpdate(
      { key: 'global' },
      { $set: { standards, whyChooseUs, icons } },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true },
    ).lean();
    revalidateTag('cms-service-settings', { expire: 0 });
    revalidatePath('/services', 'layout');
    revalidatePath('/admin/services', 'layout');
    return NextResponse.json({ success: true, data: saved });
  } catch (error) {
    console.error('Error saving service settings:', error);
    return NextResponse.json({ success: false, error: 'Failed to save service settings' }, { status: 500 });
  }
}
