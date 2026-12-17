import { sendGTMEvent } from '@next/third-parties/google';

const GTM_ID_PATTERN = /^GTM-[A-Z0-9]+$/i;

function normalizeGtmId(raw: string | undefined): string | null {
  const value = raw?.trim();
  if (!value || !GTM_ID_PATTERN.test(value)) {
    return null;
  }
  return value.toUpperCase();
}

/**
 * Validated Google Tag Manager container ID from `NEXT_PUBLIC_GTM_ID`.
 * Returns `null` when unset or invalid so no broken GTM script requests are emitted.
 */
export const GTM_ID = normalizeGtmId(process.env.NEXT_PUBLIC_GTM_ID);

/**
 * Pushes a structured event to the GTM `dataLayer` when a valid GTM container
 * is configured in the environment. Never emits personally identifiable data.
 */
export function trackGtmEvent(
  event: string,
  params: Record<string, string | number | boolean | undefined> = {}
): void {
  if (!GTM_ID || typeof window === 'undefined') return;
  sendGTMEvent({ event, ...params });
}
