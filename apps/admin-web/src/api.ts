import { createApi } from '@pooc/api-client';
import { API_URL } from './lib/config';
import { tokenStore } from './auth/tokenStore';

export const api = createApi(API_URL, tokenStore);
