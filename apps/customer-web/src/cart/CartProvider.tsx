import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import type { Cart, PublicProduct } from '@pooc/api-client';
import { api } from '../api';
import { useAuth } from '../auth/AuthContext';
import { ApiError, unwrap } from '../lib/errors';
import {
  CartContext,
  type CartFailure,
  type CartResult,
  type CartValue,
} from './CartContext';
import {
  buildGuestCart,
  guestLimit,
  readGuestLines,
  saveGuestLines,
  type GuestLine,
} from './guestCart';

const maxFrom = (details: unknown): number | undefined => {
  if (!Array.isArray(details)) return undefined;
  const first = details[0] as { max_quantity?: unknown } | undefined;
  return typeof first?.max_quantity === 'number' ? first.max_quantity : undefined;
};

const failure = (e: unknown): CartResult =>
  e instanceof ApiError
    ? { ok: false, code: e.code, message: e.message, max: maxFrom(e.details) }
    : { ok: false, message: 'Cannot reach the server. Please try again.' };

const lineGone = (): CartFailure => ({
  ok: false,
  code: 'NOT_FOUND',
  message: 'Cart item not found.',
});

const OK: CartResult = { ok: true };

/**
 * The cart. A logged-in customer's cart is kept on the server.
 * A visitor's cart is kept on this device, and is merged into the account at login.
 */
export function CartProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const userId = user?.id ?? null;

  // The logged-in customer's cart
  const [state, setState] = useState<{ userId: string; cart: Cart } | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  // The visitor's cart: the saved lines, and the details of those items
  const [lines, setLines] = useState<GuestLine[]>(readGuestLines);
  const [products, setProducts] = useState<Record<string, PublicProduct | null>>({});
  const startedFor = useRef<string | null>(null);

  // When somebody logs in: move the visitor's cart into the account, or just load the cart.
  // The ref makes sure this runs once per login, even when React runs effects twice in development.
  useEffect(() => {
    if (!userId) {
      startedFor.current = null;
      return;
    }
    if (startedFor.current === userId) return;
    startedFor.current = userId;

    const guest = readGuestLines();
    const load = async (): Promise<Cart | null> => {
      const { data } =
        guest.length > 0
          ? await api.POST('/api/v1/cart/merge', { body: { items: guest } })
          : await api.GET('/api/v1/cart');
      return data ?? null;
    };
    void load().then(
      (cart) => {
        if (!cart) {
          startedFor.current = null;
          return;
        }
        if (guest.length > 0) {
          saveGuestLines([]);
          setLines([]);
        }
        setState({ userId, cart });
      },
      () => {
        startedFor.current = null;
      },
    );
  }, [userId]);

  // For a visitor: load the details (name, price, photo, stock) of the items in the cart.
  const missing = lines
    .map((l) => l.product_id)
    .filter((id) => !(id in products))
    .join(',');
  useEffect(() => {
    if (userId || missing === '') return;
    let cancelled = false;
    const load = async (id: string): Promise<[string, PublicProduct | null] | null> => {
      try {
        const res = await api.GET('/api/v1/products/{id}', { params: { path: { id } } });
        if (res.data) return [id, res.data];
        // 404 or 400: the item does not exist (any more). Other errors: try again later.
        return res.response.status === 404 || res.response.status === 400 ? [id, null] : null;
      } catch {
        return null;
      }
    };
    void Promise.all(missing.split(',').map(load)).then((entries) => {
      if (cancelled) return;
      const found = entries.filter(
        (e): e is [string, PublicProduct | null] => e !== null,
      );
      if (found.length > 0) {
        setProducts((prev) => ({ ...prev, ...Object.fromEntries(found) }));
      }
    });
    return () => {
      cancelled = true;
    };
  }, [userId, missing]);

  const run = useCallback(
    async (key: string, call: () => Promise<Cart>): Promise<CartResult> => {
      if (!userId) return { ok: false, code: 'UNAUTHENTICATED', message: 'Please log in.' };
      setBusy(key);
      try {
        setState({ userId, cart: await call() });
        return OK;
      } catch (e) {
        return failure(e);
      } finally {
        setBusy(null);
      }
    },
    [userId],
  );

  const saveLines = useCallback((next: GuestLine[]) => {
    setLines(next);
    saveGuestLines(next);
  }, []);

  const value = useMemo<CartValue>(() => {
    if (userId) {
      const cart = state && state.userId === userId ? state.cart : null;
      return {
        cart,
        loading: cart === null,
        busy,
        add: (product, quantity) =>
          run('add', () =>
            unwrap(
              api.POST('/api/v1/cart/items', {
                body: { product_id: product.id, quantity },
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
      };
    }

    // A visitor
    const cart = buildGuestCart(lines, products);
    return {
      cart,
      loading: cart === null,
      busy: null,
      add: (product, quantity) => {
        const existing = lines.find((l) => l.product_id === product.id)?.quantity ?? 0;
        const problem = guestLimit(product, existing + quantity);
        if (problem) return Promise.resolve(problem);
        setProducts((prev) => ({ ...prev, [product.id]: product }));
        saveLines(
          existing > 0
            ? lines.map((l) =>
                l.product_id === product.id ? { ...l, quantity: existing + quantity } : l,
              )
            : [...lines, { product_id: product.id, quantity }],
        );
        return Promise.resolve(OK);
      },
      setQuantity: (itemId, quantity) => {
        const product = products[itemId];
        if (!product) return Promise.resolve(lineGone());
        const problem = guestLimit(product, quantity);
        if (problem) return Promise.resolve(problem);
        saveLines(lines.map((l) => (l.product_id === itemId ? { ...l, quantity } : l)));
        return Promise.resolve(OK);
      },
      remove: (itemId) => {
        saveLines(lines.filter((l) => l.product_id !== itemId));
        return Promise.resolve(OK);
      },
      clear: () => {
        saveLines([]);
        return Promise.resolve(OK);
      },
    };
  }, [userId, state, busy, lines, products, run, saveLines]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
