'use client';

import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from 'react';
import Link from '@/components/common/AppLink';
import { CONTACT, ROUTES, SITE } from '@/lib/constants';
import { trackGtmEvent } from '@/lib/gtm';
import {
  ACTION_CONFIG,
  CONTACT_METHODS,
  INQUIRY_TYPES,
  INTERESTED_IN_OPTIONS,
  VISIT_TIME_OPTIONS,
  buildBrochureUrl,
  buildWhatsAppHref,
  createInitialFormValues,
  submitContactLead,
  triggerBrochureDownload,
  triggerBrochureView,
  validateContactForm,
  type ContactAction,
  type ContactFieldErrors,
  type ContactFormValues,
} from '@/lib/contactForm';

interface UnifiedContactFormProps {
  action?: ContactAction;
  source?: string;
  initialInquiryType?: string;
  autoFocusName?: boolean;
  onSuccessAction?: (action: ContactAction) => void;
}

/**
 * Single reusable Harmony Harikesh contact & lead-capture form used across
 * the entire website (both inside the global ContactModal and inline on /enquire & /location).
 *
 * - Top priority mandatory fields: Full Name * + Indian Mobile Number (+91) *
 * - Smooth "Load More" / "Show Less" toggle revealing optional details
 * - Visitors can submit immediately with just Name & Mobile Number
 * - Executes post-submission continuation for Brochure View, Brochure Download, and WhatsApp
 */
export default function UnifiedContactForm({
  action = 'enquire',
  source,
  initialInquiryType,
  autoFocusName = false,
  onSuccessAction,
}: UnifiedContactFormProps) {
  const uid = useId();
  const config = ACTION_CONFIG[action];

  const [values, setValues] = useState<ContactFormValues>(() =>
    createInitialFormValues(action, initialInquiryType)
  );
  const [errors, setErrors] = useState<ContactFieldErrors>({});
  const [expanded, setExpanded] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submittedValues, setSubmittedValues] = useState<ContactFormValues | null>(null);
  const [brochureToken, setBrochureToken] = useState<string | undefined>(undefined);

  const formRef = useRef<HTMLFormElement>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);
  const successHeadingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (autoFocusName) {
      const t = window.setTimeout(() => nameInputRef.current?.focus(), 60);
      return () => window.clearTimeout(t);
    }
  }, [autoFocusName]);

  useEffect(() => {
    if (submittedValues) {
      successHeadingRef.current?.focus();
    }
  }, [submittedValues]);

  const update = <K extends keyof ContactFormValues>(field: K, value: ContactFormValues[K]) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (field in errors) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    if (isSubmitting) return;

    const validationErrors = validateContactForm(values);
    setErrors(validationErrors);
    const firstErrorKey = (Object.keys(validationErrors) as (keyof ContactFieldErrors)[])[0];
    if (firstErrorKey) {
      if (firstErrorKey === 'email' && !expanded) setExpanded(true);
      formRef.current?.querySelector<HTMLElement>(`#${uid}-${firstErrorKey}`)?.focus();
      return;
    }

    setIsSubmitting(true);
    const snapshot = { ...values };
    const result = await submitContactLead({
      values: snapshot,
      action,
      source,
      hasExpandedOptional: expanded,
    });
    setIsSubmitting(false);

    if (!result.ok) {
      setSubmitError(result.error);
      return;
    }

    trackGtmEvent('generate_lead', {
      lead_action: action,
      lead_source: source ?? 'Website Form',
    });

    setSubmittedValues(snapshot);
    setBrochureToken(result.brochureToken);
    setValues(createInitialFormValues(action, initialInquiryType));
    setErrors({});
    setExpanded(false);
    onSuccessAction?.(action);

    // Execute the exact post-submission continuation remembered from the user's trigger
    if (action === 'brochure_download') {
      triggerBrochureDownload(result.brochureToken);
    } else if (action === 'brochure_view') {
      triggerBrochureView(result.brochureToken);
    } else if (action === 'whatsapp') {
      window.open(buildWhatsAppHref(snapshot), '_blank', 'noopener,noreferrer');
    }
  };

  const resetForm = () => {
    setValues(createInitialFormValues(action, initialInquiryType));
    setErrors({});
    setSubmitError(null);
    setSubmittedValues(null);
    setBrochureToken(undefined);
    setExpanded(false);
  };

  if (submittedValues) {
    const whatsappHref = buildWhatsAppHref(submittedValues);
    const brochureViewHref = buildBrochureUrl(brochureToken, false);
    return (
      <div className="py-6 text-center space-y-6" role="status" data-contact-success>
        <span className="w-16 h-16 mx-auto rounded-full bg-[#C9A46A]/15 border border-[#C9A46A]/45 text-[#C9A46A] flex items-center justify-center">
          <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.6} aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
          </svg>
        </span>

        <div>
          <h3 ref={successHeadingRef} tabIndex={-1} className="heading-editorial text-2xl sm:text-3xl text-white outline-none mb-2">
            Thank you! Your inquiry is confirmed.
          </h3>
          <p className="text-sm text-white/75 font-light max-w-md mx-auto leading-relaxed">
            Our private sales desk will connect with you shortly.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 pt-1">
          {action === 'brochure_download' && (
            <>
              <button
                type="button"
                onClick={() => triggerBrochureDownload(brochureToken)}
                className="btn btn-primary w-full sm:w-auto"
              >
                Download PDF Again
              </button>
              <a
                href={brochureViewHref}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-glass w-full sm:w-auto"
              >
                View Brochure ↗
              </a>
            </>
          )}

          {action === 'brochure_view' && (
            <>
              <a
                href={brochureViewHref}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary w-full sm:w-auto"
              >
                Open Brochure PDF ↗
              </a>
              <button
                type="button"
                onClick={() => triggerBrochureDownload(brochureToken)}
                className="btn btn-glass w-full sm:w-auto"
              >
                Download PDF
              </button>
            </>
          )}

          {action === 'whatsapp' && (
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-whatsapp w-full sm:w-auto"
            >
              Open WhatsApp Chat ↗
            </a>
          )}

          {action !== 'brochure_download' && action !== 'brochure_view' && action !== 'whatsapp' && (
            <>
              <button type="button" onClick={resetForm} className="btn btn-glass w-full sm:w-auto">
                Submit Another Enquiry
              </button>
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-whatsapp w-full sm:w-auto"
              >
                Chat on WhatsApp
              </a>
            </>
          )}
        </div>

        <p className="text-[10px] font-mono tracking-[0.2em] uppercase text-white/45">
          {SITE.name}
        </p>
      </div>
    );
  }

  return (
    <form ref={formRef} onSubmit={handleSubmit} noValidate data-unified-contact-form>
      <p className="text-xs text-white/65 mb-5 leading-relaxed">
        {config.subtitle}{' '}
        <span className="text-white/50">
          Fields marked <span className="text-[#C9A46A]">*</span> are required.
        </span>
      </p>

      {submitError && (
        <div
          role="alert"
          className="mb-5 p-3.5 rounded-[var(--radius-sm)] bg-red-950/60 border border-red-400/40 text-red-200 text-xs sm:text-sm"
        >
          {submitError}{' '}
          <a href={`tel:${CONTACT.phone}`} className="underline text-[#C9A46A] font-medium">
            Call {CONTACT.phoneDisplay}
          </a>
        </div>
      )}

      {/* Priority 1: Mandatory Full Name + Indian Mobile Number (+91) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
        <DarkField id={`${uid}-name`} label="Full Name" required error={errors.name}>
          <input
            ref={nameInputRef}
            id={`${uid}-name`}
            name="name"
            type="text"
            autoComplete="name"
            value={values.name}
            onChange={(e) => update('name', e.target.value)}
            placeholder="e.g. Rajesh Patel"
            disabled={isSubmitting}
            required
            aria-invalid={!!errors.name}
            aria-describedby={errors.name ? `${uid}-name-error` : undefined}
            className={darkInputClass(!!errors.name)}
          />
        </DarkField>

        <DarkField id={`${uid}-mobile`} label="Mobile Number" required error={errors.mobile}>
          <div className="relative flex items-stretch">
            <span
              aria-hidden="true"
              className="inline-flex items-center px-3 rounded-l-[var(--radius-sm)] bg-[#101820] border border-r-0 border-white/15 text-xs font-mono tracking-wider text-[#C9A46A] shrink-0"
            >
              +91
            </span>
            <input
              id={`${uid}-mobile`}
              name="mobile"
              type="tel"
              inputMode="tel"
              autoComplete="tel-national"
              value={values.mobile}
              onChange={(e) => update('mobile', e.target.value)}
              placeholder="98988 29291"
              disabled={isSubmitting}
              required
              aria-invalid={!!errors.mobile}
              aria-describedby={errors.mobile ? `${uid}-mobile-error` : undefined}
              className={`${darkInputClass(!!errors.mobile)} !rounded-l-none`}
            />
          </div>
        </DarkField>
      </div>

      {/* Smooth Load More / Show Less Toggle for Optional Details */}
      <div className="mt-5">
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          aria-expanded={expanded}
          aria-controls={`${uid}-optional-panel`}
          data-contact-load-more
          className="w-full flex items-center justify-between gap-3 px-4 py-3 rounded-[var(--radius-sm)] bg-white/[0.04] hover:bg-white/[0.08] border border-dashed border-[#C9A46A]/45 hover:border-[#C9A46A] text-left transition-all duration-300 cursor-pointer"
        >
          <span className="flex items-center gap-2 text-xs sm:text-sm text-white/85">
            <span className="w-1.5 h-1.5 rounded-full bg-[#C9A46A]" aria-hidden="true" />
            <span>{expanded ? 'Hide optional requirements' : 'Add optional details (email, visit date, message)'}</span>
          </span>
          <span className="inline-flex items-center gap-1.5 text-[10px] font-mono tracking-[0.18em] uppercase text-[#C9A46A] shrink-0">
            <span>{expanded ? 'Show Less' : 'Load More'}</span>
            <svg
              className={`w-3.5 h-3.5 transition-transform duration-300 ${expanded ? 'rotate-180' : ''}`}
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
              aria-hidden="true"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
            </svg>
          </span>
        </button>
      </div>

      {/* Expandable Optional Details Panel */}
      <div
        id={`${uid}-optional-panel`}
        data-contact-optional-panel
        aria-hidden={!expanded}
        className={`grid transition-[grid-template-rows,opacity] duration-500 ease-[var(--ease-out)] ${
          expanded ? 'grid-rows-[1fr] opacity-100 mt-5' : 'grid-rows-[0fr] opacity-0'
        }`}
      >
        <div className="overflow-hidden">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5 pt-4 border-t border-white/10">
            <DarkField id={`${uid}-email`} label="Email Address" error={errors.email}>
              <input
                id={`${uid}-email`}
                name="email"
                type="email"
                inputMode="email"
                autoComplete="email"
                value={values.email}
                onChange={(e) => update('email', e.target.value)}
                placeholder="rajesh@example.com"
                disabled={isSubmitting || !expanded}
                aria-invalid={!!errors.email}
                aria-describedby={errors.email ? `${uid}-email-error` : undefined}
                className={darkInputClass(!!errors.email)}
              />
            </DarkField>

            <DarkField id={`${uid}-inquiryType`} label="Inquiry Type">
              <select
                id={`${uid}-inquiryType`}
                name="inquiryType"
                value={values.inquiryType}
                onChange={(e) => update('inquiryType', e.target.value)}
                disabled={isSubmitting || !expanded}
                className={`${darkInputClass(false)} cursor-pointer`}
              >
                {INQUIRY_TYPES.map((type) => (
                  <option key={type} value={type} className="bg-[#17191B] text-white">
                    {type}
                  </option>
                ))}
              </select>
            </DarkField>

            <fieldset className="sm:col-span-2">
              <legend className="block text-[11px] font-mono tracking-[0.18em] uppercase text-white/70 mb-2">
                Preferred Contact Method
              </legend>
              <div className="flex flex-wrap gap-2">
                {CONTACT_METHODS.map((method) => {
                  const selected = values.contactMethod === method;
                  return (
                    <button
                      key={method}
                      type="button"
                      disabled={isSubmitting || !expanded}
                      onClick={() => update('contactMethod', method)}
                      aria-pressed={selected}
                      className={`px-3.5 py-2 rounded-full text-[11px] font-medium tracking-[0.14em] uppercase border transition-all duration-300 cursor-pointer ${
                        selected
                          ? 'bg-[#C9A46A] text-[#101820] border-[#C9A46A]'
                          : 'bg-white/[0.04] text-white/80 border-white/15 hover:border-[#C9A46A]/60 hover:text-white'
                      }`}
                    >
                      {method}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <DarkField id={`${uid}-interestedIn`} label="Interested In" className="sm:col-span-2">
              <select
                id={`${uid}-interestedIn`}
                name="interestedIn"
                value={values.interestedIn}
                onChange={(e) => update('interestedIn', e.target.value)}
                disabled={isSubmitting || !expanded}
                className={`${darkInputClass(false)} cursor-pointer`}
              >
                <option value="" className="bg-[#17191B] text-white">
                  Select preference (optional)
                </option>
                {INTERESTED_IN_OPTIONS.map((opt) => (
                  <option key={opt} value={opt} className="bg-[#17191B] text-white">
                    {opt}
                  </option>
                ))}
              </select>
            </DarkField>

            <DarkField id={`${uid}-visitDate`} label="Preferred Visit Date">
              <input
                id={`${uid}-visitDate`}
                name="visitDate"
                type="date"
                value={values.visitDate}
                onChange={(e) => update('visitDate', e.target.value)}
                disabled={isSubmitting || !expanded}
                className={`${darkInputClass(false)} [color-scheme:dark]`}
              />
            </DarkField>

            <DarkField id={`${uid}-visitTime`} label="Preferred Visit Time">
              <select
                id={`${uid}-visitTime`}
                name="visitTime"
                value={values.visitTime}
                onChange={(e) => update('visitTime', e.target.value)}
                disabled={isSubmitting || !expanded}
                className={`${darkInputClass(false)} cursor-pointer`}
              >
                <option value="" className="bg-[#17191B] text-white">
                  Select time slot (optional)
                </option>
                {VISIT_TIME_OPTIONS.map((slot) => (
                  <option key={slot} value={slot} className="bg-[#17191B] text-white">
                    {slot}
                  </option>
                ))}
              </select>
            </DarkField>

            <DarkField id={`${uid}-message`} label="Message / Additional Requirements" className="sm:col-span-2">
              <textarea
                id={`${uid}-message`}
                name="message"
                rows={2}
                maxLength={500}
                value={values.message}
                onChange={(e) => update('message', e.target.value)}
                placeholder="Share floor preference, questions, or additional requirements"
                disabled={isSubmitting || !expanded}
                className={`${darkInputClass(false)} resize-none`}
              />
            </DarkField>
          </div>
        </div>
      </div>

      {/* LinkedIn-style Legal Consent Notice */}
      <p className="mt-5 text-[11px] text-white/60 text-center leading-relaxed">
        By clicking <span className="text-white/85">{config.submitLabel}</span>, you agree to the{' '}
        {SITE.name}{' '}
        <Link
          href={ROUTES.termsAndConditions}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[#C9A46A] hover:text-white underline underline-offset-2 transition-colors"
        >
          Terms &amp; Conditions
        </Link>{' '}
        and{' '}
        <Link
          href={ROUTES.privacyPolicy}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[#C9A46A] hover:text-white underline underline-offset-2 transition-colors"
        >
          Privacy Policy
        </Link>
        .
      </p>

      {/* Primary Submit CTA */}
      <button
        type="submit"
        disabled={isSubmitting}
        className="btn btn-primary w-full mt-3.5 !py-4"
      >
        {isSubmitting ? (
          <>
            <span
              className="w-3.5 h-3.5 border-2 border-[#101820]/30 border-t-[#101820] rounded-full animate-spin"
              aria-hidden="true"
            />
            <span>Submitting...</span>
          </>
        ) : (
          <>
            <span>{config.submitLabel}</span>
            <svg className="btn-arrow" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.6} aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12h15m0 0l-6.75-6.75M19.5 12l-6.75 6.75" />
            </svg>
          </>
        )}
      </button>

      <p className="mt-3 text-[11px] text-white/45 text-center">
        Shared exclusively with the {SITE.name} private sales desk
      </p>
    </form>
  );
}

function darkInputClass(invalid: boolean) {
  return `w-full rounded-[var(--radius-sm)] bg-[#17191B] border px-3.5 py-2.5 text-sm text-white placeholder:text-white/40 focus:outline-none focus:bg-[#1C2128] transition-colors disabled:opacity-60 ${
    invalid
      ? 'border-red-400 focus:border-red-400'
      : 'border-white/15 focus:border-[#C9A46A]'
  }`;
}

function DarkField({
  id,
  label,
  required,
  error,
  className = '',
  children,
}: {
  id: string;
  label: string;
  required?: boolean;
  error?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={className}>
      <label
        htmlFor={id}
        className="block text-[11px] font-mono tracking-[0.18em] uppercase text-white/75 mb-2"
      >
        {label}
        {required && (
          <span className="text-[#C9A46A]" aria-hidden="true">
            {' '}
            *
          </span>
        )}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="text-xs text-red-300 mt-1.5 flex items-center gap-1.5">
          <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
            <path
              fillRule="evenodd"
              d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-5a.75.75 0 01.75.75v4.5a.75.75 0 01-1.5 0v-4.5A.75.75 0 0110 5zm0 10a1 1 0 100-2 1 1 0 000 2z"
              clipRule="evenodd"
            />
          </svg>
          {error}
        </p>
      )}
    </div>
  );
}
