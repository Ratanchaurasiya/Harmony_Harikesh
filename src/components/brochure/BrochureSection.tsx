'use client';

import Image from 'next/image';
import { useContactModal } from '@/components/contact/ContactModalProvider';
import { MEDIA, SITE } from '@/lib/constants';

/**
 * Gated Official Project Brochure Showcase Section.
 * Both "Download Brochure" and "View Brochure" open the single unified global ContactModal,
 * preserving the visitor's selected action and never exposing an ungated PDF URL.
 */
export default function BrochureSection() {
  const { openContactModal } = useContactModal();

  return (
    <section
      id="brochure"
      aria-labelledby="brochure-heading"
      className="relative bg-[#F7F4EE] text-[#17191B] section-padding border-t border-[#DDD5C7] overflow-hidden"
    >
      <div className="content-max">
        <div
          data-reveal
          className="grid grid-cols-1 lg:grid-cols-12 rounded-[var(--radius-lg)] overflow-hidden bg-[#101820] text-white border border-[#C9A46A]/30 shadow-[var(--shadow-lift)]"
        >
          {/* Left Visual Preview Plate */}
          <div className="lg:col-span-5 relative min-h-[260px] sm:min-h-[340px] lg:min-h-full bg-[#17191B] overflow-hidden">
            <Image
              src={MEDIA.towers.front}
              alt="Harmony Harikesh official brochure preview — three 31-storey towers"
              fill
              className="object-cover object-center"
              sizes="(max-width: 1024px) 100vw, 42vw"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#101820]/90 via-[#101820]/30 to-[#101820]/25"
            />
            <div className="absolute top-5 left-5 px-3.5 py-1.5 rounded-full bg-[#101820]/80 backdrop-blur-md border border-[#C9A46A]/45 text-[9px] font-mono tracking-[0.22em] uppercase text-[#C9A46A]">
              Official E-Brochure · PDF
            </div>
            <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-4">
              <div>
                <p className="text-[10px] font-mono tracking-[0.2em] uppercase text-[#C9A46A] mb-1">
                  {SITE.developer}
                </p>
                <p className="heading-editorial text-2xl text-white">
                  {SITE.name} Dossier
                </p>
              </div>
              <span className="text-[10px] font-mono tracking-[0.18em] uppercase text-white/65">
                RERA {SITE.rera}
              </span>
            </div>
          </div>

          {/* Right Editorial Copy & Gated CTAs */}
          <div className="lg:col-span-7 p-8 sm:p-12 lg:p-14 flex flex-col justify-center relative">
            <div
              aria-hidden="true"
              className="absolute inset-0 pointer-events-none bg-[radial-gradient(60%_70%_at_90%_10%,rgba(201,164,106,0.14),transparent_70%)]"
            />
            <div className="relative z-10 space-y-6">
              <span className="eyebrow eyebrow-light">Official Architectural Dossier</span>
              <h2
                id="brochure-heading"
                className="heading-editorial text-3xl sm:text-5xl text-white font-normal leading-[1.08]"
              >
                The {SITE.name} <span className="italic font-light text-[#C9A46A]">Brochure</span>
              </h2>
              <p className="text-sm sm:text-base text-white/75 font-light leading-relaxed max-w-xl">
                Access the complete official brochure featuring 31-storey tower elevations, the suspended skywalk,
                4 BHK Sky Living layouts with the 2 Living Room Concept, and Science City Road specifications.
              </p>

              <ul className="flex flex-wrap gap-x-6 gap-y-2 text-[11px] font-mono tracking-[0.16em] uppercase text-white/70 pt-1">
                {['Architectural Elevations', '4 BHK Sky Living Plans', 'Suspended Skywalk & Amenities'].map(
                  (item) => (
                    <li key={item} className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#C9A46A]" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  )
                )}
              </ul>

              <div className="pt-3 flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5">
                <button
                  type="button"
                  onClick={() =>
                    openContactModal({ action: 'brochure_download', source: 'Brochure Section' })
                  }
                  data-brochure-trigger="download"
                  className="btn btn-primary w-full sm:w-auto"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} className="w-4 h-4" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
                  </svg>
                  <span>Download Brochure</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    openContactModal({ action: 'brochure_view', source: 'Brochure Section' })
                  }
                  data-brochure-trigger="view"
                  className="btn btn-glass w-full sm:w-auto"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} className="w-4 h-4 text-[#C9A46A]" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  <span>View Brochure</span>
                </button>
              </div>

              <p className="text-[11px] text-white/50">
                Instant PDF access unlocks immediately after sharing your name and mobile number.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
