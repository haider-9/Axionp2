import dbConnect from '@/lib/db';
import ServiceSettings from '@/models/ServiceSettings';
import type { ServiceStandard } from '@/lib/services';

export const defaultServiceStandards: ServiceStandard[] = [
  { icon: 'ShieldCheck', title: 'Safe installation', text: 'Install to code and site requirements' },
  { icon: 'BadgeCheck', title: 'Quality checked', text: 'Products and workmanship checked' },
  { icon: 'UsersRound', title: 'Experienced team', text: 'Handled by trained lighting technicians' },
  { icon: 'Sparkles', title: 'Clean finish', text: 'Careful alignment and tidy handover' },
];

export const defaultWhyChooseUs = [
  { title: 'One accountable team', text: 'Planning, supply, and installation stay coordinated.' },
  { title: 'Practical recommendations', text: 'Solutions are chosen for the space and how it is used.' },
  { title: 'Quality workmanship', text: 'Our team focuses on safe work and a considered finish.' },
  { title: 'Support after handover', text: 'We remain available for follow-up and maintenance.' },
];

export const defaultServiceIcons = [
  { name: 'ShieldCheck', svg: '' },
  { name: 'BadgeCheck', svg: '' },
  { name: 'UsersRound', svg: '' },
  { name: 'Sparkles', svg: '' },
  { name: 'Lightbulb', svg: '' },
  { name: 'Wrench', svg: '' },
  { name: 'Ruler', svg: '' },
  { name: 'Clock3', svg: '' },
];

type ServiceSettingsRecord = {
  standards?: ServiceStandard[];
  whyChooseUs?: { title: string; text: string }[];
  icons?: { name: string; svg: string }[];
};

export async function getServiceSettings(): Promise<{
  standards: ServiceStandard[];
  whyChooseUs: { title: string; text: string }[];
  icons: { name: string; svg: string }[];
}> {
  try {
    await dbConnect();
    const settings = await ServiceSettings.findOne({ key: 'global' }).lean<ServiceSettingsRecord | null>();
    return {
      standards: settings?.standards?.length ? settings.standards : defaultServiceStandards,
      whyChooseUs: settings?.whyChooseUs?.length ? settings.whyChooseUs : defaultWhyChooseUs,
      icons: settings?.icons?.length ? settings.icons : defaultServiceIcons,
    };
  } catch (error) {
    console.error('[services] Failed to load shared settings:', error);
    return { standards: defaultServiceStandards, whyChooseUs: defaultWhyChooseUs, icons: defaultServiceIcons };
  }
}
