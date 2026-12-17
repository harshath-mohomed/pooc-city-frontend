import { createApi } from '@pooc/api-client';
import { tokenStore } from './auth/tokenStore';
import { API_URL } from './lib/config';

export const api = createApi(API_URL, tokenStore);
