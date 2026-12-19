import type { Cart, CartItem, PublicProduct } from '@pooc/api-client';
import { lineCents } from '../lib/format';
import type { CartFailure } from './CartContext';

const KEY = 'pooc.guest.cart';

export type GuestLine = { product_id: string; quantity: number };

/** The visitor's cart, as saved on this device. Anything odd in storage is ignored. */
export function readGuestLines(): GuestLine[] {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    if (!Array.isArray(raw)) return [];
    return raw
      .filter(
        (l): l is GuestLine =>
          typeof l === 'object' &&
          l !== null &&
          typeof (l as GuestLine).product_id === 'string' &&
          Number.isInteger((l as GuestLine).quantity) &&
          (l as GuestLine).quantity > 0,
      )
      .slice(0, 100); // the API accepts at most 100 lines when merging
  } catch {
    return [];
  }
}

export function saveGuestLines(lines: GuestLine[]): void {
  try {
    if (lines.length > 0) localStorage.setItem(KEY, JSON.stringify(lines));
    else localStorage.removeItem(KEY);
  } catch {
    // storage is full or blocked: the cart still works until the page is closed
  }
}

/** The same limits the server applies: stock and the admin's maximum per order. */
export function guestLimit(product: PublicProduct, quantity: number): CartFailure | null {
  if (product.stock_status === 'out_of_stock') {
    return { ok: false, code: 'OUT_OF_STOCK', message: 'This item is out of stock.', max: 0 };
  }
  if (quantity > product.max_quantity) {
    return {
      ok: false,
      code: 'QUANTITY_NOT_AVAILABLE',
      message: 'That quantity is not available.',
      max: product.max_quantity,
    };
  }
  return null;
}

type Built = { item: CartItem; cents: number };

/**
 * Builds the same cart object the API returns, from the saved lines and the item details.
 * `products[id]` is null for an item that no longer exists.
 * Returns null while some item details are still being loaded.
 */
export function buildGuestCart(
  lines: GuestLine[],
  products: Record<string, PublicProduct | null>,
): Cart | null {
  if (lines.some((l) => !(l.product_id in products))) return null;

  const built: Built[] = lines.map((line) => {
    const p = products[line.product_id];
    if (!p) {
      return {
        cents: 0,
        item: {
          id: line.product_id,
          product: {
            id: line.product_id,
            name_en: 'Unavailable item',
            name_si: 'නොමැති භාණ්ඩයක්',
            image_url: null,
            sale_type: 'unit',
            quantity_step: 1,
          },
          quantity: line.quantity,
          unit_price: '0.00',
          line_total: '0.00',
          max_quantity: 0,
          issue: 'unavailable',
        },
      };
    }
    const issue =
      p.stock_status === 'out_of_stock'
        ? 'out_of_stock'
        : line.quantity > p.max_quantity
          ? 'exceeds_available'
          : null;
    const cents = lineCents(p.price, p.sale_type, line.quantity);
    return {
      cents,
      item: {
        id: p.id,
        product: {
          id: p.id,
          name_en: p.name_en,
          name_si: p.name_si,
          image_url: p.image_url,
          sale_type: p.sale_type,
          quantity_step: p.quantity_step,
        },
        quantity: line.quantity,
        unit_price: p.price,
        line_total: (cents / 100).toFixed(2),
        max_quantity: p.max_quantity,
        issue,
      },
    };
  });

  const payable = built.filter((b) => b.item.issue === null);
  const subtotalCents = payable.reduce((sum, b) => sum + b.cents, 0);
  return {
    items: built.map((b) => b.item),
    subtotal: (subtotalCents / 100).toFixed(2),
    item_count: built.length,
    has_issues: payable.length !== built.length,
  };
}
