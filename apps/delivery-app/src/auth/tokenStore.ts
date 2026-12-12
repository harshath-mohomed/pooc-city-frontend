import * as SecureStore from 'expo-secure-store';
import type { Tokens } from '@pooc/api-client';

// Tokens live in the phone's secure storage (iOS Keychain, Android Keystore).
const KEY = 'pooc.delivery.tokens';

let cache: Tokens | null | undefined; // undefined = not read from the phone yet
let loggedOutHandler: (() => void) | undefined;

export const setLoggedOutHandler = (fn: (() => void) | undefined) => {
  loggedOutHandler = fn;
};

export const tokenStore = {
  async getTokens(): Promise<Tokens | null> {
    if (cache !== undefined) return cache;
    try {
      const raw = await SecureStore.getItemAsync(KEY);
      cache = raw ? (JSON.parse(raw) as Tokens) : null;
    } catch {
      cache = null;
    }
    return cache;
  },
  async setTokens(tokens: Tokens | null): Promise<void> {
    cache = tokens;
    try {
      if (tokens) await SecureStore.setItemAsync(KEY, JSON.stringify(tokens));
      else await SecureStore.deleteItemAsync(KEY);
    } catch {
      // the in-memory copy still works for this session
    }
  },
  onLoggedOut(): void {
    loggedOutHandler?.();
  },
};
