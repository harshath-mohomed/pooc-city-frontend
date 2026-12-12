import { createApi } from '@pooc/api-client';
import { tokenStore } from './auth/tokenStore';

export const api = createApi(
  import.meta.env.VITE_API_URL ?? 'http://localhost:3000',
  tokenStore,
);
