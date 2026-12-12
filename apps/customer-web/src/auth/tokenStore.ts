import type { Tokens } from '@pooc/api-client';

const KEY = 'pooc.customer.tokens';

let loggedOutHandler: (() => void) | undefined;

export const setLoggedOutHandler = (fn: (() => void) | undefined) => {
  loggedOutHandler = fn;
};

export const tokenStore = {
  getTokens(): Tokens | null {
    try {
      const raw = localStorage.getItem(KEY);
      return raw ? (JSON.parse(raw) as Tokens) : null;
    } catch {
      return null;
    }
  },
  setTokens(tokens: Tokens | null): void {
    if (tokens) localStorage.setItem(KEY, JSON.stringify(tokens));
    else localStorage.removeItem(KEY);
  },
  onLoggedOut(): void {
    loggedOutHandler?.();
  },
};
