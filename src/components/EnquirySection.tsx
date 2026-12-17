'use client';

import { useState } from 'react';
import UnifiedContactForm from '@/components/contact/UnifiedContactForm';
import { useContactModal } from '@/components/contact/ContactModalProvider';
import DeveloperLogo from '@/components/common/DeveloperLogo';
import { CONTACT, MAPS_URL, SITE } from '@/lib/constants';
import type { ContactAction } from '@/lib/contactForm';

interface EnquirySectionProps {
  initialInquiryType?: string;
  action?: ContactAction;
  source?: string;
}

/**
 * Embedded Contact & Consultation Section used on `/enquire` and `/location`.
 * Reuses the exact same `UnifiedContactForm` as the global `ContactModal` so the
 * entire website operates on one consistent lead-capture system.
 */
export default function EnquirySection({
  initialInquiryType,
  action = 'enquire',
  source = 'Enquiry Section',
}: EnquirySectionProps) {
  const { openContactModal } = useContactModal();
  const [showAllContacts, setShowAllContacts] = useState(false);

  return (
    <section
      id="enquire"
      data-section="enquiry"
      aria-labelledby="enquire-heading"
      className="section-padding bg-[#F7F4EE]"
    >
      <div className="content-max">
        <div className="grid grid-cols-1 lg:grid-cols-12 rounded-[var(--radius-lg)] overflow-hidden shadow-[var(--shadow-lift)] border border-[#C9A46A]/30 bg-[#101820] text-white">
          {/* Left Panel — Private Sales Desk Contact Details with Smooth Load More */}
          <aside className="lg:col-span-5 bg-[#101820] p-8 sm:p-11 flex flex-col justify-between gap-10 relative overflow-hidden border-b lg:border-b-0 lg:border-r border-white/10">
            <div
              aria-hidden="true"
              className="absolute inset-0 pointer-events-none bg-[radial-gradient(65%_50%_at_80%_0%,rgba(201,164,106,0.16),transparent_70%)]"
            />

            <div className="relative z-10">
              <span className="eyebrow eyebrow-light mb-5">Private Consultation</span>
              <h2 id="enquire-heading" className="heading-editorial text-4xl md:text-5xl text-white">
                Private Sales <span className="italic text-[#C9A46A]">Desk</span>
              </h2>
              <p className="mt-4 text-sm sm:text-base text-white/75 font-light leading-relaxed max-w-sm">
                Connect directly with our {SITE.developer} advisory team for a private walkthrough of ready-to-move{' '}
                {SITE.type} residences.
              </p>

              {/* Primary Verified Contact Card */}
              <div className="mt-8 space-y-3">
                <div className="p-5 rounded-[var(--radius-md)] bg-white/[0.05] border border-[#C9A46A]/35">
                  <p className="text-[10px] font-mono tracking-[0.22em] uppercase text-[#C9A46A] mb-1.5">
                    Primary Contact
                  </p>
                  <p className="heading-editorial text-2xl text-white leading-snug">
                    {SITE.name} Sales Desk
                  </p>
                  <DeveloperLogo className="mt-2.5 h-4 w-auto opacity-90" />
                  <a
                    href={`tel:${CONTACT.phone}`}
                    className="mt-4 inline-flex items-center gap-2.5 text-base font-medium tracking-[0.12em] text-[#C9A46A] hover:text-white transition-colors"
                  >
                    <span className="w-8 h-8 rounded-full bg-[#C9A46A] text-[#101820] flex items-center justify-center shrink-0">
                      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8} aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z" />
                      </svg>
                    </span>
                    <span>{CONTACT.phoneDisplay}</span>
                  </a>
                </div>

                {/* Smoothly Expanded Additional Verified Contacts */}
                <div
                  id="additional-contact-details"
                  className={`grid transition-[grid-template-rows,opacity] duration-500 ease-[var(--ease-out)] ${
                    showAllContacts ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                  }`}
                >
                  <div className="overflow-hidden">
                    <ul className="space-y-3 pt-1">
                      <li>
                        <button
                          type="button"
                          onClick={() => openContactModal({ action: 'whatsapp', source: 'Sales Desk Panel' })}
                          className="w-full text-left group flex items-center gap-3.5 p-3.5 rounded-[var(--radius-md)] bg-white/[0.05] border border-white/10 hover:border-[#C9A46A]/50 hover:bg-white/[0.08] transition-all duration-300 cursor-pointer"
                        >
                          <span className="w-9 h-9 rounded-full bg-[#C9A46A] text-[#101820] flex items-center justify-center shrink-0">
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} aria-hidden="true">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zM2.25 12.76c0 1.6 1.123 2.994 2.707 3.227 1.087.16 2.185.283 3.293.369V21l4.184-4.183a1.14 1.14 0 01.778-.332 48.294 48.294 0 005.83-.498c1.585-.233 2.708-1.626 2.708-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0012 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018z" />
                            </svg>
                          </span>
                          <span className="flex flex-col min-w-0">
                            <span className="text-[10px] tracking-[0.2em] uppercase text-white/60">WhatsApp Concierge</span>
                            <span className="text-sm text-white truncate">Chat directly with us</span>
                          </span>
                        </button>
                      </li>
                      <ContactRow
                        href={`mailto:${CONTACT.email}`}
                        label="Official Email"
                        value={CONTACT.email}
                        icon="mail"
                      />
                      <ContactRow
                        href={MAPS_URL}
                        label="Site Address"
                        value={CONTACT.address}
                        icon="pin"
                        external
                      />
                    </ul>
                  </div>
                </div>

                {!showAllContacts && (
                  <button
                    type="button"
                    onClick={() => setShowAllContacts(true)}
                    aria-expanded={showAllContacts}
                    aria-controls="additional-contact-details"
                    data-load-more-contacts
                    className="w-full mt-2 inline-flex items-center justify-center gap-2.5 px-5 py-3 rounded-full border border-[#C9A46A]/50 bg-white/[0.04] hover:bg-[#C9A46A] text-[#C9A46A] hover:text-[#101820] text-[11px] font-medium tracking-[0.2em] uppercase transition-all duration-300 cursor-pointer"
                  >
                    <span>Load More</span>
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8} aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                    </svg>
                  </button>
                )}
              </div>
            </div>

            <div className="relative z-10 pt-6 border-t border-white/10 flex items-center justify-between text-[10px] font-mono tracking-[0.2em] uppercase text-white/60">
              <span>{SITE.status}</span>
              <span className="text-[#C9A46A]">RERA: {SITE.rera}</span>
            </div>
          </aside>

          {/* Right Panel — Unified Contact Form (Deep Navy & Charcoal + Champagne Gold) */}
          <div className="lg:col-span-7 bg-[#141A21] p-6 sm:p-10 lg:p-12">
            <UnifiedContactForm
              action={action}
              source={source}
              initialInquiryType={initialInquiryType}
            />
          </div>
        </div>
      </div>
    </section>
  );
}

function ContactRow({
  href,
  label,
  value,
  icon,
  external,
}: {
  href: string;
  label: string;
  value: string;
  icon: 'mail' | 'pin';
  external?: boolean;
}) {
  const paths = {
    mail: 'M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75',
    pin: 'M15 10.5a3 3 0 11-6 0 3 3 0 016 0z M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z',
  };
  return (
    <li>
      <a
        href={href}
        {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
        className="group flex items-center gap-3.5 p-3.5 rounded-[var(--radius-md)] bg-white/[0.05] border border-white/10 hover:border-[#C9A46A]/50 hover:bg-white/[0.08] transition-all duration-300"
      >
        <span className="w-9 h-9 rounded-full bg-[#C9A46A] text-[#101820] flex items-center justify-center shrink-0">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d={paths[icon]} />
          </svg>
        </span>
        <span className="flex flex-col min-w-0">
          <span className="text-[10px] tracking-[0.2em] uppercase text-white/60">{label}</span>
          <span className="text-sm text-white truncate">{value}</span>
        </span>
        <svg
          className="w-4 h-4 ml-auto text-white/50 transition-transform duration-500 group-hover:translate-x-1 shrink-0"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={1.5}
          aria-hidden="true"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
        </svg>
      </a>
    </li>
  );
}
