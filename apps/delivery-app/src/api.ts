import { createApi } from '@pooc/api-client';
import { tokenStore } from './auth/tokenStore';

export const api = createApi(
  process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3000',
  tokenStore,
);
