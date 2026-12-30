import { createSakuraApiClient } from '@sakura/api-client';

const API_BASE_URL =
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_BASE_URL) ||
  'http://localhost:4000';

export const sakuraApi = createSakuraApiClient({
  baseUrl: API_BASE_URL,
});
