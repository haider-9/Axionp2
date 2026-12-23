import type { OrderItem } from '@/types';
import { getOrderVariantOptions, type OrderVariantOption } from './orderVariants';

function OptionList({ options, nested = false }: { options: OrderVariantOption[]; nested?: boolean }) {
  return (
    <ul className={nested ? 'mt-1 ml-1' : 'space-y-2.5'}>
      {options.map(({ name, value, details, children }, index) => (
        <li
          key={index}
          className={nested
            ? 'relative pt-1.5 pl-5 before:absolute before:inset-y-0 before:left-0 before:border-l before:border-brand/40 last:before:bottom-auto last:before:h-[1.15rem] after:absolute after:top-[1.15rem] after:left-0 after:w-3 after:border-t after:border-brand/40'
            : undefined}
        >
          <div className="wrap-anywhere text-sm leading-6">
            <span className="text-slate-700">{name}: </span>
            <span className="font-semibold text-slate-950">{value}</span>
            {typeof details?.priceModifier === 'number' && details.priceModifier !== 0 && (
              <span className="ml-2 text-xs tabular-nums text-slate-600">
                {details.priceModifier > 0 ? '+' : '−'}Rs. {Math.abs(details.priceModifier).toLocaleString()}
              </span>
            )}
            {details?.sku && <p className="text-xs leading-5 text-slate-600">SKU {details.sku}</p>}
            {Object.entries(details?.customProperties ?? {}).map(([key, property]) => (
              <p key={key} className="text-xs leading-5 text-slate-600">
                {key.replace(/_/g, ' ')}: {typeof property === 'string' ? property : JSON.stringify(property)}
              </p>
            ))}
          </div>
          {!!children?.length && <OptionList options={children} nested />}
        </li>
      ))}
    </ul>
  );
}

export default function OrderItemVariants({ variants }: { variants: OrderItem['variants'] }) {
  const options = getOrderVariantOptions(variants);
  if (!options.length) return null;

  return (
    <div className="my-3">
      <p className="mb-2 text-xs font-semibold text-slate-800">Selected options</p>
      <div className="rounded-lg bg-brand-tint px-4 py-3">
        <OptionList options={options} />
      </div>
    </div>
  );
}
