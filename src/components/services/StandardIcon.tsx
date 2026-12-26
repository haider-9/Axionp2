import {
  BadgeCheck, Cable, Check, Clock3, Droplet, Gauge, Lightbulb, Plug, Ruler,
  Shield, ShieldCheck, Sparkles, Sun, Thermometer, UsersRound, Wrench, Zap,
  createLucideIcon, type LucideIcon,
} from 'lucide-react';

export type ServiceIcon = { name: string; svg: string };

const Wiring = createLucideIcon('Wiring', [
  ['path', { d: 'M4 3v6m16 6v6M4 6h9a3 3 0 0 1 0 6h-4a3 3 0 1 0 0 6h11', key: 'wire' }],
]);

const builtIns: Record<string, LucideIcon> = {
  Droplet, Zap, Shield, Wiring, Cable, ShieldCheck, BadgeCheck, UsersRound, Sparkles,
  Lightbulb, Wrench, Ruler, Clock3, Check, Gauge, Plug, Sun, Thermometer,
};

export const standardIconNames = Object.keys(builtIns);

export default function StandardIcon({
  name, icons, className,
}: {
  name: string;
  icons: ServiceIcon[];
  className: string;
}) {
  const svg = icons.find(icon => icon.name === name)?.svg;
  const classes = `inline-block shrink-0 text-brand ${className}`;
  if (svg) {
    // A mask keeps custom SVGs in the same brand color without inlining their markup.
    const mask = `url("data:image/svg+xml,${encodeURIComponent(svg)}") center / contain no-repeat`;
    return <span aria-hidden="true" className={`${classes} bg-current`} style={{ mask, WebkitMask: mask }} />;
  }
  const Icon = Object.hasOwn(builtIns, name) ? builtIns[name] : Check;
  return <Icon aria-hidden="true" className={classes} strokeWidth={1.6} />;
}
