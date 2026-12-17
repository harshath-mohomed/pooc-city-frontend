import type { SaleType } from '../lib/format';
import { quantityText } from '../lib/format';

const PRESETS = [250, 500, 1000, 2000]; // grams

/** Units go up by 1. Weights go up by 100 g, with quick buttons. The API accepts steps of 25 g. */
export function QuantityPicker({
  saleType,
  step,
  max,
  value,
  onChange,
}: {
  saleType: SaleType;
  step: number;
  max: number;
  value: number;
  onChange: (value: number) => void;
}) {
  const move = saleType === 'weight' ? 100 : 1;
  const clamp = (v: number) => Math.min(max, Math.max(step, v));
  const button =
    'h-11 w-11 rounded-lg border border-slate-300 bg-white text-lg font-semibold disabled:opacity-40';

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <button
          type="button"
          className={button}
          aria-label="-"
          disabled={value <= step}
          onClick={() => onChange(clamp(value - move))}
        >
          −
        </button>
        <div className="flex h-11 min-w-28 items-center justify-center rounded-lg border border-slate-300 bg-white px-4 font-semibold">
          {quantityText(saleType, value)}
        </div>
        <button
          type="button"
          className={button}
          aria-label="+"
          disabled={value >= max}
          onClick={() => onChange(clamp(value + move))}
        >
          +
        </button>
      </div>
      {saleType === 'weight' && (
        <div className="flex flex-wrap gap-2">
          {PRESETS.filter((g) => g <= max).map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => onChange(g)}
              className={`rounded-full border px-3 py-1 text-sm ${
                value === g
                  ? 'border-blue-700 bg-blue-50 font-semibold text-blue-700'
                  : 'border-slate-300 text-slate-700'
              }`}
            >
              {quantityText('weight', g)}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
