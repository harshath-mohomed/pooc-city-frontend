import { createApi } from '@pooc/api-client';

export const api = createApi(import.meta.env.VITE_API_URL ?? 'http://localhost:3000');