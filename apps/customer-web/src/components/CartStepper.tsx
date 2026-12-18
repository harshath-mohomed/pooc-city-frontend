import { quantityText, type SaleType } from '../lib/format';

/** A small quantity control for a cart line. Weights go up by 100 g, the API accepts 25 g steps. */
export function CartStepper({
  saleType,
  step,
  value,
  max,
  disabled,
  onChange,
}: {
  saleType: SaleType;
  step: number;
  value: number;
  max: number;
  disabled?: boolean;
  onChange: (value: number) => void;
}) {
  const move = saleType === 'weight' ? 100 : 1;
  const button =
    'h-9 w-9 rounded-lg border border-slate-300 bg-white font-semibold disabled:opacity-40';
  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        className={button}
        aria-label="-"
        disabled={disabled || value <= step}
        onClick={() => onChange(Math.max(step, value - move))}
      >
        −
      </button>
      <span className="min-w-16 text-center text-sm font-semibold">
        {quantityText(saleType, value)}
      </span>
      <button
        type="button"
        className={button}
        aria-label="+"
        disabled={disabled || value >= max}
        onClick={() => onChange(Math.min(max, value + move))}
      >
        +
      </button>
    </div>
  );
}
