const DEFAULT_API_BASE_URL = 'https://projects.advaityaprojects.com';
const DEFAULT_PROJECT_KEY = 'harmony-harikesh';
const REQUEST_TIMEOUT_MS = 12_000;

export const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_BASE_URL || DEFAULT_API_BASE_URL
).replace(/\/+$/, '');

export const PROJECT_KEY = (
  process.env.NEXT_PUBLIC_PROJECT_KEY || DEFAULT_PROJECT_KEY
).trim();

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export interface LeadSubmissionInput {
  fullName: string;
  phone: string;
  email?: string;
  minBudget?: string | number;
  maxBudget?: string | number;
  configuration?: string;
  possessionStatus?: string;
  localityPreferences?: string;
  minFloor?: string | number;
  maxFloor?: string | number;
  preferredFloor?: string;
  inquiryType?: string;
  visitDate?: string;
  rating?: string | number;
  sourcePage?: string;
}

export type LeadSubmissionResult =
  | { ok: true }
  | { ok: false; error: string };

function generateIdempotencyKey(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  // RFC 4122 v4 fallback for older browsers without crypto.randomUUID
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (ch) => {
    const rand = Math.floor(Math.random() * 16);
    const val = ch === 'x' ? rand : (rand & 0x3) | 0x8;
    return val.toString(16);
  });
}

function cleanString(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function extractDigits(value: string): string {
  return value.replace(/\D/g, '');
}

/**
 * Shared public lead submission client for Harmony Harikesh (Server B).
 * Uses CORS + X-Project-Key + per-attempt Idempotency-Key (zero secrets in frontend).
 */
export async function submitLead(input: LeadSubmissionInput): Promise<LeadSubmissionResult> {
  const fullName = cleanString(input.fullName);
  const rawPhone = cleanString(input.phone);
  const phoneDigits = extractDigits(rawPhone);
  const email = cleanString(input.email);

  // Client-side contract enforcement (backend rejects <10 or >15 digits with HTTP 400)
  if (!fullName || phoneDigits.length < 10 || phoneDigits.length > 15) {
    return {
      ok: false,
      error: 'Please enter your name and a valid 10-digit phone number.',
    };
  }

  if (email && !EMAIL_RE.test(email)) {
    return {
      ok: false,
      error: 'Please enter a valid email address.',
    };
  }

  const payload: Record<string, string | number> = {
    projectKey: PROJECT_KEY,
    fullName,
    phone: rawPhone,
    sourcePage:
      cleanString(input.sourcePage) ||
      (typeof window !== 'undefined' ? window.location.pathname : '/'),
  };

  if (email) payload.email = email;
  if (input.minBudget !== undefined && String(input.minBudget).trim() !== '') {
    payload.minBudget = String(input.minBudget).trim();
  }
  if (input.maxBudget !== undefined && String(input.maxBudget).trim() !== '') {
    payload.maxBudget = String(input.maxBudget).trim();
  }

  const optionalStrings: Array<[keyof LeadSubmissionInput, string]> = [
    ['configuration', 'configuration'],
    ['possessionStatus', 'possessionStatus'],
    ['localityPreferences', 'localityPreferences'],
    ['preferredFloor', 'preferredFloor'],
    ['inquiryType', 'inquiryType'],
    ['visitDate', 'visitDate'],
  ];

  for (const [inputKey, payloadKey] of optionalStrings) {
    const val = cleanString(input[inputKey]);
    if (val) payload[payloadKey] = val;
  }

  if (input.minFloor !== undefined && String(input.minFloor).trim() !== '') {
    payload.minFloor = String(input.minFloor).trim();
  }
  if (input.maxFloor !== undefined && String(input.maxFloor).trim() !== '') {
    payload.maxFloor = String(input.maxFloor).trim();
  }
  if (input.rating !== undefined && String(input.rating).trim() !== '') {
    payload.rating = String(input.rating).trim();
  }

  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(`${API_BASE_URL}/api/leads`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'X-Project-Key': PROJECT_KEY,
        'Idempotency-Key': generateIdempotencyKey(),
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    const data = await response.json().catch(() => null);

    if ((response.status === 200 || response.status === 201) && data?.success === true) {
      return { ok: true };
    }

    if (response.status === 400) {
      return {
        ok: false,
        error: 'Please enter your name and a valid 10-digit phone number.',
      };
    }

    if (response.status === 429) {
      return {
        ok: false,
        error: 'Too many requests. Please wait a few minutes and try again.',
      };
    }

    return {
      ok: false,
      error: 'Unable to submit right now. Please try again in a moment or call us directly.',
    };
  } catch {
    return {
      ok: false,
      error: 'Unable to submit right now. Please try again in a moment or call us directly.',
    };
  } finally {
    window.clearTimeout(timeoutId);
  }
}
