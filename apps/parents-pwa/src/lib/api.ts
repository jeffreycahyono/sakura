import { createSakuraApiClient } from '@sakura/api-client';

export const API_BASE_URL =
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_BASE_URL?.trim()) ||
  'http://localhost:4000';

export const ADMIN_WEB_URL =
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_ADMIN_WEB_URL?.trim()) ||
  'http://localhost:5173';

export const sakuraApi = createSakuraApiClient({
  baseUrl: API_BASE_URL,
});
