import createClient from 'openapi-fetch';
import type { paths } from './schema';

export const createApi = (baseUrl: string) => createClient<paths>({ baseUrl });
export type { paths };