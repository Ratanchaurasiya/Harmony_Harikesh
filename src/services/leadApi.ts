import { API_BASE_URL, PROJECT_KEY, buildApiUrl } from '@/lib/config';

export { API_BASE_URL, PROJECT_KEY };

const REQUEST_TIMEOUT_MS = 12_000;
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
  notes?: string;
  sourcePage?: string;
}

export type LeadSubmissionResult =
  | { ok: true; leadId?: string; brochureToken?: string }
  | { ok: false; error: string };

function generateIdempotencyKey(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (ch) => {
    const rand = Math.floor(Math.random() * 16);
    const val = ch === 'x' ? rand : (rand & 0x3) | 0x8;
    return val.toString(16);
  });
}

function cleanString(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function cleanScalar(value: string | number | undefined): string {
  if (value === undefined || value === null) return '';
  return String(value).trim();
}

function extractDigits(value: string): string {
  return value.replace(/\D/g, '');
}

function parseNumeric(raw: string): number | null {
  if (!raw) return null;
  const cleaned = raw.replace(/,/g, '');
  if (!/^-?\d+(?:\.\d+)?$/.test(cleaned)) return null;
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : null;
}

/**
 * Same-origin lead submission client for Harmony Harikesh.
 * Posts directly to `/api/leads` (or `NEXT_PUBLIC_API_BASE_URL/api/leads` if overridden)
 * with `X-Project-Key` and per-attempt `Idempotency-Key`.
 */
export async function submitLead(input: LeadSubmissionInput): Promise<LeadSubmissionResult> {
  const fullName = cleanString(input.fullName);
  const rawPhone = cleanString(input.phone);
  const phoneDigits = extractDigits(rawPhone);
  const email = cleanString(input.email);

  // Client-side validation matching backend & MySQL schema rules
  if (fullName.length < 2 || phoneDigits.length < 10 || phoneDigits.length > 15) {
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

  const minBudget = cleanScalar(input.minBudget);
  const maxBudget = cleanScalar(input.maxBudget);
  const minBudgetNum = parseNumeric(minBudget);
  const maxBudgetNum = parseNumeric(maxBudget);
  if (minBudgetNum !== null && maxBudgetNum !== null && minBudgetNum > maxBudgetNum) {
    return {
      ok: false,
      error: 'Minimum budget cannot exceed maximum budget.',
    };
  }

  const minFloor = cleanScalar(input.minFloor);
  const maxFloor = cleanScalar(input.maxFloor);
  const minFloorNum = parseNumeric(minFloor);
  const maxFloorNum = parseNumeric(maxFloor);
  if (minFloorNum !== null && maxFloorNum !== null && minFloorNum > maxFloorNum) {
    return {
      ok: false,
      error: 'Minimum floor cannot exceed maximum floor.',
    };
  }

  const payload = {
    projectKey: PROJECT_KEY,
    fullName,
    phone: rawPhone,
    email,
    minBudget,
    maxBudget,
    configuration: cleanString(input.configuration),
    possessionStatus: cleanString(input.possessionStatus),
    localityPreferences: cleanString(input.localityPreferences),
    minFloor,
    maxFloor,
    preferredFloor: cleanString(input.preferredFloor),
    inquiryType: cleanString(input.inquiryType) || 'New Booking Inquiry',
    visitDate: cleanString(input.visitDate),
    rating: cleanScalar(input.rating),
    notes: cleanString(input.notes),
    sourcePage:
      cleanString(input.sourcePage) ||
      (typeof window !== 'undefined' ? window.location.pathname : '/'),
  };

  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(buildApiUrl('/api/leads'), {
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
      return {
        ok: true,
        leadId: typeof data.leadId === 'string' ? data.leadId : undefined,
        brochureToken: typeof data.brochureToken === 'string' ? data.brochureToken : undefined,
      };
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
