import { resolveEnvironment, resolveApiUrl } from './environment';

export const runtimeConfig = resolveEnvironment(import.meta.env, import.meta.env.MODE);

/** No cookies, cross-origin redirects, or alternate API on failure. */
export function apiFetch(endpoint: string, options: RequestInit = {}): Promise<Response> {
  const url = resolveApiUrl(runtimeConfig, endpoint);
  return fetch(url, { ...options, credentials: 'omit', redirect: 'error' });
}
