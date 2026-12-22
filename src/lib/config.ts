/**
 * Same-origin API configuration for Harmony Harikesh (Web App 2 of 9).
 * Defaults API_BASE_URL to '' (empty string) so production forms submit directly
 * to same-origin `/api/leads` with zero CORS overhead.
 */

export const DEFAULT_PROJECT_KEY = 'harmony-harikesh';

export const API_BASE_URL = (process.env.NEXT_PUBLIC_API_BASE_URL || '')
  .trim()
  .replace(/\/+$/, '');

export const PROJECT_KEY = (
  process.env.NEXT_PUBLIC_PROJECT_KEY || DEFAULT_PROJECT_KEY
)
  .trim()
  .toLowerCase();

export function buildApiUrl(endpointPath: string): string {
  const normalizedPath = endpointPath.startsWith('/')
    ? endpointPath
    : `/${endpointPath}`;
  return `${API_BASE_URL}${normalizedPath}`;
}
