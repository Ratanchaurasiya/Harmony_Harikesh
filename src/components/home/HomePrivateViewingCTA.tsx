import Image from 'next/image';
import ContactTriggerButton from '@/components/contact/ContactTriggerButton';
import { CONTACT, MEDIA, SITE } from '@/lib/constants';

/**
 * Section 9 — Striking Final Private Viewing CTA on the Homepage.
 */
export default function HomePrivateViewingCTA() {
  return (
    <section
      id="private-viewing"
      aria-labelledby="private-viewing-heading"
      className="relative bg-[#17191B] text-white overflow-hidden border-t border-[#C9A46A]/25"
    >
      {/* Subtle architectural twilight backdrop */}
      <div aria-hidden="true" className="absolute inset-0 pointer-events-none">
        <Image
          src={MEDIA.towers.skyline}
          alt=""
          fill
          className="object-cover object-center opacity-25"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#101820]/90 via-[#101820]/80 to-[#101820]" />
      </div>

      <div className="relative z-10 content-max py-20 sm:py-28 md:py-36">
        <div
          data-reveal
          className="max-w-4xl mx-auto text-center rounded-[var(--radius-lg)] border border-[#C9A46A]/30 bg-[#101820]/65 backdrop-blur-md px-6 py-14 sm:px-14 sm:py-20 shadow-[0_30px_90px_-30px_rgba(0,0,0,0.85)]"
        >
          <span className="eyebrow eyebrow-light justify-center mb-5">
            Private Sales Desk · {SITE.status} · RERA {SITE.rera}
          </span>

          <h2
            id="private-viewing-heading"
            className="heading-editorial text-4xl sm:text-5xl md:text-6xl lg:text-7xl text-white font-normal leading-[1.06] mb-6"
          >
            Experience <span className="italic font-light text-[#C9A46A]">Harmony Harikesh</span>
          </h2>

          <p className="text-base sm:text-lg md:text-xl text-white/80 font-light max-w-2xl mx-auto leading-relaxed mb-10">
            Discover an architectural landmark designed for an elevated way of living.
          </p>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3.5 sm:gap-4 max-w-md sm:max-w-none mx-auto">
            <ContactTriggerButton
              action="private_viewing"
              source="Homepage Private Viewing CTA"
              className="btn btn-primary w-full sm:w-auto"
            >
              Book a Private Viewing
              <svg className="btn-arrow" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12h15m0 0l-6.75-6.75M19.5 12l-6.75 6.75" />
              </svg>
            </ContactTriggerButton>
            <a href={`tel:${CONTACT.phone}`} className="btn btn-glass w-full sm:w-auto">
              Call {CONTACT.phoneDisplay}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
