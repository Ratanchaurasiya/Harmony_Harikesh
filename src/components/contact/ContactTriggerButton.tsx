'use client';

import type { ReactNode } from 'react';
import { useContactModal } from '@/components/contact/ContactModalProvider';
import type { ContactAction } from '@/lib/contactForm';

interface ContactTriggerButtonProps {
  action?: ContactAction;
  source?: string;
  defaultInquiryType?: string;
  className?: string;
  children: ReactNode;
  ariaLabel?: string;
  dataTrigger?: string;
  onBeforeOpen?: () => void;
}

/**
 * Reusable trigger button that opens the single global ContactModal with the
 * visitor's exact intent preserved (works cleanly inside both Server and Client Components).
 */
export default function ContactTriggerButton({
  action = 'enquire',
  source,
  defaultInquiryType,
  className = 'btn btn-primary',
  children,
  ariaLabel,
  dataTrigger,
  onBeforeOpen,
}: ContactTriggerButtonProps) {
  const { openContactModal } = useContactModal();

  return (
    <button
      type="button"
      onClick={() => {
        onBeforeOpen?.();
        openContactModal({ action, source, defaultInquiryType });
      }}
      aria-label={ariaLabel}
      data-contact-trigger={dataTrigger ?? action}
      className={className}
    >
      {children}
    </button>
  );
}
