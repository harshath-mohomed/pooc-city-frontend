import createClient from 'openapi-fetch';
import type { components, paths } from './schema';

export type { components, paths };
export type User = components['schemas']['UserDto'];
export type AuthSession = components['schemas']['AuthResponseDto'];
export type RegisterInput = components['schemas']['RegisterDto'];

export type Tokens = { access_token: string; refresh_token: string };

export type Product = components['schemas']['ProductDto'];
export type AdminCategory = components['schemas']['AdminCategoryDto'];

export type PublicProduct = components['schemas']['PublicProductDto'];
export type Category = components['schemas']['CategoryDto'];

export type Cart = components['schemas']['CartDto'];
export type CartItem = components['schemas']['CartItemDto'];

export interface TokenStore {
  getTokens(): Tokens | null | Promise<Tokens | null>;
  setTokens(tokens: Tokens | null): void | Promise<void>;
  /** Called when the refresh token is no longer accepted. Send the user to the login screen. */
  onLoggedOut?(): void;
}

const isAuthRoute = (url: string) => new URL(url).pathname.includes('/auth/');

/**
 * Creates the API client.
 * With a token store it adds the access token to every request, and when a request
 * gets a 401 it refreshes the tokens once and sends the request again.
 */
export function createApi(baseUrl: string, store?: TokenStore) {
  if (!store) return createClient<paths>({ baseUrl });

  let refreshing: Promise<boolean> | null = null;

  const doRefresh = async (): Promise<boolean> => {
    const tokens = await store.getTokens();
    if (!tokens) return false;
    try {
      const res = await fetch(`${baseUrl}/api/v1/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refresh_token: tokens.refresh_token }),
      });
      if (res.status === 401) {
        await store.setTokens(null);
        store.onLoggedOut?.();
        return false;
      }
      if (!res.ok) return false;
      const data = (await res.json()) as Tokens;
      await store.setTokens({
        access_token: data.access_token,
        refresh_token: data.refresh_token,
      });
      return true;
    } catch {
      return false; // network problem: keep the tokens and try again later
    }
  };

  // Only one refresh at a time. A refresh token can be used once, so parallel
  // requests must share the same refresh instead of each starting their own.
  const refresh = () => {
    refreshing ??= doRefresh().finally(() => {
      refreshing = null;
    });
    return refreshing;
  };

  const authFetch = async (input: Request): Promise<Response> => {
    if (isAuthRoute(input.url)) return fetch(input);
    const retry = input.clone(); // a request body can be read only once
    const tokens = await store.getTokens();
    if (tokens) {
      input.headers.set('Authorization', `Bearer ${tokens.access_token}`);
    }
    const response = await fetch(input);
    if (response.status !== 401 || !tokens) return response;
    if (!(await refresh())) return response;
    const fresh = await store.getTokens();
    if (fresh) {
      retry.headers.set('Authorization', `Bearer ${fresh.access_token}`);
    }
    return fetch(retry);
  };

  return createClient<paths>({ baseUrl, fetch: authFetch });
}
