import { createContext, useContext } from 'react';
import type { Cart, PublicProduct } from '@pooc/api-client';

export type CartFailure = {
  ok: false;
  code?: string;
  message: string;
  /** The most that can be ordered, when it is known (units, or grams). */
  max?: number;
};
export type CartResult = { ok: true } | CartFailure;

export interface CartValue {
  /** null while loading. For a visitor it is the cart saved on this device. */
  cart: Cart | null;
  loading: boolean;
  /** "add", or the id of the line being changed (logged-in customers only). */
  busy: string | null;
  add(product: PublicProduct, quantity: number): Promise<CartResult>;
  /** itemId is the cart line id. For a visitor it is the product id. */
  setQuantity(itemId: string, quantity: number): Promise<CartResult>;
  remove(itemId: string): Promise<CartResult>;
  clear(): Promise<CartResult>;
}

export const CartContext = createContext<CartValue | null>(null);

export function useCart(): CartValue {
  const value = useContext(CartContext);
  if (!value) throw new Error('useCart must be used inside <CartProvider>');
  return value;
}
