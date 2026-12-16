'use client';

import { useEffect } from 'react';
import UnifiedContactForm from '@/components/contact/UnifiedContactForm';
import { ACTION_CONFIG, type ContactAction } from '@/lib/contactForm';

export interface ContactModalRequest {
  action: ContactAction;
  source?: string;
  defaultInquiryType?: string;
}

interface ContactModalProps {
  request: ContactModalRequest | null;
  onClose: () => void;
}

/**
 * Single reusable luxury ContactModal powering all website-wide enquiries,
 * private viewings, WhatsApp Concierge requests, and gated Brochure View/Download flows.
 */
export default function ContactModal({ request, onClose }: ContactModalProps) {
  const isOpen = request !== null;

  useEffect(() => {
    if (!isOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);

    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen, onClose]);

  if (!isOpen || !request) return null;

  const config = ACTION_CONFIG[request.action];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="global-contact-modal-title"
      data-contact-modal
      data-contact-action={request.action}
      className="fixed inset-0 z-[160] flex items-center justify-center p-4 sm:p-6 bg-[#070B10]/85 backdrop-blur-md lightbox-enter"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-xl max-h-[92dvh] overflow-y-auto rounded-[var(--radius-lg)] bg-[#101820] text-white border border-[#C9A46A]/40 shadow-[0_32px_90px_-20px_rgba(0,0,0,0.92)]">
        {/* Ambient champagne-gold top glow */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-40 pointer-events-none bg-[radial-gradient(75%_80%_at_50%_0%,rgba(201,164,106,0.2),transparent_75%)]"
        />

        {/* Modal Header */}
        <div className="relative flex items-start justify-between gap-4 px-6 sm:px-8 pt-6 sm:pt-7 pb-5 border-b border-white/10">
          <div>
            <span className="inline-flex items-center gap-2 text-[10px] font-mono tracking-[0.22em] uppercase text-[#C9A46A] mb-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#C9A46A]" aria-hidden="true" />
              {config.eyebrow}
            </span>
            <h2
              id="global-contact-modal-title"
              className="heading-editorial text-2xl sm:text-3xl text-white font-normal leading-tight"
            >
              {config.title}{' '}
              <span className="italic font-light text-[#C9A46A]">{config.accentWord}</span>
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close contact form"
            className="w-10 h-10 rounded-full bg-white/[0.06] border border-white/15 text-white/80 hover:bg-[#C9A46A] hover:text-[#101820] hover:border-[#C9A46A] flex items-center justify-center transition-colors shrink-0 cursor-pointer"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8} aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Unified Contact Form Body */}
        <div className="relative px-6 sm:px-8 py-6 sm:py-7">
          <UnifiedContactForm
            key={`${request.action}-${request.source ?? ''}-${request.defaultInquiryType ?? ''}`}
            action={request.action}
            source={request.source}
            initialInquiryType={request.defaultInquiryType}
            autoFocusName
          />
        </div>
      </div>
    </div>
  );
}
