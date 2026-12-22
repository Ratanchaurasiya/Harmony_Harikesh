import { MEDIA, WHATSAPP_URL } from '@/lib/constants';
import { buildApiUrl } from '@/lib/config';
import { submitLead, type LeadSubmissionResult } from '@/services/leadApi';

export type ContactAction =
  | 'enquire'
  | 'private_viewing'
  | 'floor_plans'
  | 'site_visit'
  | 'whatsapp'
  | 'brochure_view'
  | 'brochure_download';

export const CONTACT_METHODS = ['Phone Call', 'WhatsApp', 'Email'] as const;
export type ContactMethod = (typeof CONTACT_METHODS)[number];

export const INQUIRY_TYPES = [
  'Contact Inquiry',
  'New Booking Inquiry',
  'Book a Private Viewing',
  '4 BHK Floor Plans & Brochure',
  'Site Visit Request',
  'Brochure Download',
  'Callback Request',
  'Pricing & Availability',
] as const;

export const INTERESTED_IN_OPTIONS = [
  '4 BHK Sky Living',
  '2 Living Room Concept',
  'Suspended Skywalk & Sky Deck',
  'Upper Floor Panoramic Views',
  'Ready to Move Possession',
] as const;

export const VISIT_TIME_OPTIONS = [
  'Morning (10:00 AM – 12:00 PM)',
  'Afternoon (12:00 PM – 4:00 PM)',
  'Evening (4:00 PM – 7:00 PM)',
  'Flexible',
] as const;

export interface ContactFormValues {
  name: string;
  mobile: string;
  email: string;
  contactMethod: ContactMethod;
  inquiryType: string;
  interestedIn: string;
  visitDate: string;
  visitTime: string;
  message: string;
}

export type ContactFieldErrors = Partial<Record<'name' | 'mobile' | 'email', string>>;

export interface ContactActionConfig {
  eyebrow: string;
  title: string;
  accentWord: string;
  subtitle: string;
  submitLabel: string;
  defaultInquiryType: string;
  successMessage: string;
}

export const ACTION_CONFIG: Record<ContactAction, ContactActionConfig> = {
  enquire: {
    eyebrow: 'Private Sales Desk',
    title: 'Connect With',
    accentWord: 'Harmony Harikesh',
    subtitle: 'Enter your name and mobile number — our private sales advisor will reach out promptly.',
    submitLabel: 'Submit Enquiry',
    defaultInquiryType: 'Contact Inquiry',
    successMessage: 'Thank you! Your inquiry is confirmed.',
  },
  private_viewing: {
    eyebrow: 'Private Viewing Request',
    title: 'Book a Private',
    accentWord: 'Viewing',
    subtitle: 'Share your name and mobile number to arrange an exclusive walkthrough of our 4 BHK Sky Living residences.',
    submitLabel: 'Confirm Viewing Request',
    defaultInquiryType: 'Book a Private Viewing',
    successMessage: 'Thank you! Your inquiry is confirmed.',
  },
  floor_plans: {
    eyebrow: 'Floor Plans & Dossier',
    title: 'Request 4 BHK',
    accentWord: 'Floor Plans',
    subtitle: 'Share your name and mobile number to receive detailed 4 BHK Sky Living configurations and layouts.',
    submitLabel: 'Request Floor Plans',
    defaultInquiryType: '4 BHK Floor Plans & Brochure',
    successMessage: 'Thank you! Your inquiry is confirmed.',
  },
  site_visit: {
    eyebrow: 'Science City Road · Ahmedabad',
    title: 'Schedule a',
    accentWord: 'Site Visit',
    subtitle: 'Enter your name and mobile number to plan a curated on-site visit to Harmony Harikesh.',
    submitLabel: 'Schedule Site Visit',
    defaultInquiryType: 'Site Visit Request',
    successMessage: 'Thank you! Your inquiry is confirmed.',
  },
  whatsapp: {
    eyebrow: 'WhatsApp Concierge',
    title: 'Connect on',
    accentWord: 'WhatsApp',
    subtitle: 'Share your name and mobile number to start a direct WhatsApp conversation with our sales desk.',
    submitLabel: 'Continue to WhatsApp',
    defaultInquiryType: 'Callback Request',
    successMessage: 'Thank you! Your inquiry is confirmed.',
  },
  brochure_view: {
    eyebrow: 'Official Project Brochure · PDF',
    title: 'View Official',
    accentWord: 'Brochure',
    subtitle: 'Share your name and mobile number to instantly open the Harmony Harikesh architectural brochure.',
    submitLabel: 'Submit & View Brochure',
    defaultInquiryType: 'Brochure Download',
    successMessage: 'Thank you! Your inquiry is confirmed.',
  },
  brochure_download: {
    eyebrow: 'Official Project Brochure · PDF',
    title: 'Download Official',
    accentWord: 'Brochure',
    subtitle: 'Share your name and mobile number to download the original Harmony Harikesh brochure PDF.',
    submitLabel: 'Submit & Download Brochure',
    defaultInquiryType: 'Brochure Download',
    successMessage: 'Thank you! Your inquiry is confirmed.',
  },
};

export function createInitialFormValues(
  action: ContactAction,
  overrideInquiryType?: string
): ContactFormValues {
  const config = ACTION_CONFIG[action];
  const validOverride =
    overrideInquiryType && INQUIRY_TYPES.includes(overrideInquiryType as (typeof INQUIRY_TYPES)[number])
      ? overrideInquiryType
      : config.defaultInquiryType;

  return {
    name: '',
    mobile: '',
    email: '',
    contactMethod: action === 'whatsapp' ? 'WhatsApp' : 'Phone Call',
    inquiryType: validOverride,
    interestedIn: '',
    visitDate: '',
    visitTime: '',
    message: '',
  };
}

const NAME_RE = /^[\p{L}\s.'-]{2,120}$/u;
const INDIAN_MOBILE_RE = /^(?:(?:\+?91|0)[\s-]?)?[6-9]\d{9}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Normalizes user-typed Indian mobile input into `+91 XXXXXXXXXX` when valid. */
export function normalizeIndianMobile(raw: string): string {
  const digits = raw.replace(/[^\d]/g, '');
  if (digits.length === 10) return `+91 ${digits}`;
  if (digits.length === 11 && digits.startsWith('0')) return `+91 ${digits.slice(1)}`;
  if (digits.length === 12 && digits.startsWith('91')) return `+91 ${digits.slice(2)}`;
  return raw.trim();
}

/** Validates mandatory Full Name + Indian Mobile Number, and optional Email only if entered. */
export function validateContactForm(values: ContactFormValues): ContactFieldErrors {
  const errors: ContactFieldErrors = {};
  const trimmedName = values.name.trim();
  const compactMobile = values.mobile.replace(/[\s()-]/g, '');
  const trimmedEmail = values.email.trim();

  if (!trimmedName) {
    errors.name = 'Full name is required';
  } else if (trimmedName.length < 2 || !NAME_RE.test(trimmedName)) {
    errors.name = 'Please enter a valid full name';
  }

  if (!compactMobile) {
    errors.mobile = 'Mobile number is required';
  } else if (!INDIAN_MOBILE_RE.test(compactMobile)) {
    errors.mobile = 'Enter a valid 10-digit Indian mobile number (e.g. 98988 29291)';
  }

  if (trimmedEmail && !EMAIL_RE.test(trimmedEmail)) {
    errors.email = 'Enter a valid email address';
  }

  return errors;
}

export function buildBrochureUrl(brochureToken?: string, download = false): string {
  if (brochureToken) {
    const params = new URLSearchParams({ token: brochureToken });
    if (download) params.set('download', '1');
    return buildApiUrl(`/api/brochure?${params.toString()}`);
  }
  return MEDIA.brochurePdf;
}

export function triggerBrochureDownload(brochureToken?: string) {
  const link = document.createElement('a');
  link.href = buildBrochureUrl(brochureToken, true);
  link.download = MEDIA.brochureFilename;
  link.rel = 'noopener noreferrer';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function triggerBrochureView(brochureToken?: string) {
  window.open(buildBrochureUrl(brochureToken, false), '_blank', 'noopener,noreferrer');
}

export function buildWhatsAppHref(values: ContactFormValues): string {
  const parts = [
    `Hi, I'm ${values.name.trim()} and I'm interested in Harmony Harikesh.`,
    values.inquiryType ? `Inquiry: ${values.inquiryType}.` : null,
    values.interestedIn ? `Interested in: ${values.interestedIn}.` : null,
    values.message.trim() ? `Note: ${values.message.trim()}` : null,
  ].filter(Boolean);

  const basePhone = WHATSAPP_URL.split('?')[0];
  return `${basePhone}?text=${encodeURIComponent(parts.join(' '))}`;
}

export async function submitContactLead({
  values,
  action,
  hasExpandedOptional,
}: {
  values: ContactFormValues;
  action: ContactAction;
  source?: string;
  hasExpandedOptional: boolean;
}): Promise<LeadSubmissionResult> {
  const normalizedPhone = normalizeIndianMobile(values.mobile);
  const config = ACTION_CONFIG[action];

  // Map form values cleanly to same-origin /api/leads JSON contract
  const selectedInterest = values.interestedIn.trim();
  const configuration =
    selectedInterest && selectedInterest !== 'Ready to Move Possession'
      ? selectedInterest
      : hasExpandedOptional
        ? '4 BHK Sky Living'
        : undefined;
  const possessionStatus =
    selectedInterest === 'Ready to Move Possession' ? 'Ready to Move' : undefined;

  const extraNotes = [
    values.contactMethod ? `Preferred Contact: ${values.contactMethod}` : '',
    values.visitTime ? `Preferred Time: ${values.visitTime}` : '',
    values.message.trim(),
  ]
    .filter(Boolean)
    .join(' | ');

  return submitLead({
    fullName: values.name.trim(),
    phone: normalizedPhone,
    email: values.email.trim() || undefined,
    configuration,
    possessionStatus,
    inquiryType: values.inquiryType.trim() || config.defaultInquiryType,
    visitDate: values.visitDate.trim() || undefined,
    notes: extraNotes || undefined,
    sourcePage: typeof window !== 'undefined' ? window.location.pathname : '/',
  });
}
