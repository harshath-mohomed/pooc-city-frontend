import type { TFunction } from 'i18next';
import { quantityText, type SaleType } from '../lib/format';
import type { CartFailure } from './CartContext';

/** A cart error in the customer's language. Unknown codes fall back to the API's own message. */
export function cartMessage(
  t: TFunction,
  failure: CartFailure,
  saleType: SaleType = 'unit',
): string {
  return t(`cart.errors.${failure.code ?? 'UNKNOWN'}`, {
    max: quantityText(saleType, failure.max ?? 0),
    defaultValue: failure.message,
  });
}
