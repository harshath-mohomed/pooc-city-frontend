import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Cart } from '@pooc/api-client';
import { api } from '../api';
import { useAuth } from '../auth/AuthContext';
import { ApiError, unwrap } from '../lib/errors';
import { CartContext, type CartResult, type CartValue } from './CartContext';

const maxFrom = (details: unknown): number | undefined => {
  if (!Array.isArray(details)) return undefined;
  const first = details[0] as { max_quantity?: unknown } | undefined;
  return typeof first?.max_quantity === 'number' ? first.max_quantity : undefined;
};

const failure = (e: unknown): CartResult =>
  e instanceof ApiError
    ? { ok: false, code: e.code, message: e.message, max: maxFrom(e.details) }
    : { ok: false, message: 'Cannot reach the server. Please try again.' };

/** The logged-in customer's cart, kept on the server. */
export function CartProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const userId = user?.id ?? null;
  const [state, setState] = useState<{ userId: string; cart: Cart } | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  // Load the cart when somebody logs in.
  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    void api.GET('/api/v1/cart').then(
      ({ data }) => {
        if (!cancelled && data) setState({ userId, cart: data });
      },
      () => undefined,
    );
    return () => {
      cancelled = true;
    };
  }, [userId]);

  // A cart that belongs to somebody who has logged out is never shown.
  const cart = state && state.userId === userId ? state.cart : null;

  const run = useCallback(
    async (key: string, call: () => Promise<Cart>): Promise<CartResult> => {
      if (!userId) return { ok: false, code: 'UNAUTHENTICATED', message: 'Please log in.' };
      setBusy(key);
      try {
        setState({ userId, cart: await call() });
        return { ok: true };
      } catch (e) {
        return failure(e);
      } finally {
        setBusy(null);
      }
    },
    [userId],
  );

  const value = useMemo<CartValue>(
    () => ({
      cart,
      loading: userId !== null && cart === null,
      busy,
      add: (productId, quantity) =>
        run('add', () =>
          unwrap(
            api.POST('/api/v1/cart/items', {
              body: { product_id: productId, quantity },
            }),
          ),
        ),
      setQuantity: (itemId, quantity) =>
        run(itemId, () =>
          unwrap(
            api.PATCH('/api/v1/cart/items/{id}', {
              params: { path: { id: itemId } },
              body: { quantity },
            }),
          ),
        ),
      remove: (itemId) =>
        run(itemId, () =>
          unwrap(
            api.DELETE('/api/v1/cart/items/{id}', { params: { path: { id: itemId } } }),
          ),
        ),
      clear: () => run('clear', () => unwrap(api.DELETE('/api/v1/cart'))),
    }),
    [cart, userId, busy, run],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
