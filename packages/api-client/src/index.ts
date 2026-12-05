import createClient from 'openapi-fetch';
import type { paths } from './schema';

export const api = createClient<paths>({
  baseUrl: 'http://localhost:3000/api/v1',
});
export type { paths };