'use client';

import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import StandardIcon, { standardIconNames, type ServiceIcon } from '@/components/services/StandardIcon';
import type { ServiceStandard } from '@/lib/services';

const labels: Record<string, string> = {
  Zap: 'Voltage', ShieldCheck: 'Shield check', BadgeCheck: 'Quality check',
  UsersRound: 'Team', Clock3: 'Clock', Lightbulb: 'Light bulb',
};

export default function StandardFields({
  items, icons, onChange,
}: {
  items: ServiceStandard[];
  icons: ServiceIcon[];
  onChange: (items: ServiceStandard[]) => void;
}) {
  const names = [...new Set([
    ...standardIconNames,
    ...icons.map(icon => icon.name),
    ...items.map(item => item.icon),
  ].filter(name => name?.trim()))];

  function update(index: number, patch: Partial<ServiceStandard>) {
    onChange(items.map((item, current) => current === index ? { ...item, ...patch } : item));
  }

  return (
    <div className="space-y-4">
      {items.map((item, index) => (
        <div key={index} className="grid gap-3 border-t pt-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] lg:grid-cols-[12rem_1fr_1.5fr]">
          <div className="grid min-w-0 content-start gap-1.5 text-sm font-medium">
            Icon
            <Select value={item.icon} onValueChange={icon => update(index, { icon })}>
              <SelectTrigger className="w-full" aria-label={`Icon for standard ${index + 1}, ${item.title}`}>
                <SelectValue placeholder="Choose an icon" />
              </SelectTrigger>
              <SelectContent data-lenis-prevent className="max-h-[min(18rem,var(--radix-select-content-available-height))]">
                {names.map(name => {
                  const label = Object.hasOwn(labels, name) ? labels[name] : name;
                  return (
                    <SelectItem key={name} value={name} textValue={label}>
                      <span className="flex min-w-0 items-center gap-2">
                        <StandardIcon name={name} icons={icons} className="size-5" />
                        <span className="truncate">{label}</span>
                      </span>
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>
          </div>
          <label className="grid min-w-0 content-start gap-1.5 text-sm font-medium">
            Title
            <Input maxLength={100} value={item.title} onChange={event => update(index, { title: event.target.value })} />
          </label>
          <label className="grid min-w-0 gap-1.5 text-sm font-medium sm:col-span-2 lg:col-span-1">
            Description
            <Textarea rows={2} maxLength={300} value={item.text} onChange={event => update(index, { text: event.target.value })} />
          </label>
        </div>
      ))}
    </div>
  );
}
