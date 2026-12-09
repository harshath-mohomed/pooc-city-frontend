import { createApi } from '@pooc/api-client';

export const api = createApi(process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3000');
