import Image from 'next/image';
import Link from 'next/link';
import ContactTriggerButton from '@/components/contact/ContactTriggerButton';
import DeveloperLogo from '@/components/common/DeveloperLogo';
import { CONTACT, MEDIA, ROUTES, SITE } from '@/lib/constants';

const KEY_STATS = [
  { value: '31', label: 'Storeys' },
  { value: '03', label: 'Iconic Towers' },
  { value: '360°', label: 'Panoramic Skies' },
] as const;

/**
 * Section 2 — Project Introduction.
 * Asymmetric 12-column architectural monograph introduction placed directly
 * beneath the clean full-screen homepage video hero.
 */
export default function HomeIntroSection() {
  return (
    <section
      id="home-overview"
      aria-labelledby="home-main-heading"
      className="relative bg-[#101820] text-white border-t border-[#C9A46A]/25 overflow-hidden"
    >
      {/* Subtle champagne-gold architectural ambient lighting */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none bg-[radial-gradient(55%_55%_at_75%_20%,rgba(201,164,106,0.16),transparent_68%),radial-gradient(45%_45%_at_12%_85%,rgba(201,164,106,0.08),transparent_65%)]"
      />

      {/* Fine architectural grid guides */}
      <div aria-hidden="true" className="absolute inset-0 pointer-events-none">
        <div className="h-full w-full max-w-[1400px] mx-auto px-6 md:px-12 flex justify-between border-x border-white/[0.05]">
          <div className="w-px h-full bg-white/[0.04] hidden lg:block" />
          <div className="w-px h-full bg-white/[0.04] hidden lg:block" />
        </div>
      </div>

      <div className="relative z-10 content-max py-14 sm:py-20 lg:py-24">
        {/* Top Architectural Ledger Strip */}
        <div
          data-reveal
          className="flex flex-wrap items-center justify-between gap-4 pb-8 mb-10 lg:mb-14 border-b border-white/10 text-[10px] sm:text-[11px] font-mono tracking-[0.22em] uppercase text-white/75"
        >
          <p className="inline-flex items-center gap-2.5">
            <span className="relative flex w-1.5 h-1.5 shrink-0" aria-hidden="true">
              <span className="absolute inset-0 rounded-full bg-[#C9A46A] animate-ping opacity-60" />
              <span className="relative w-1.5 h-1.5 rounded-full bg-[#C9A46A]" />
            </span>
            <span>Science City Road, Ahmedabad · 31-Storey Sky Living</span>
          </p>
          <div className="inline-flex items-center gap-3 text-[#C9A46A]/90">
            <DeveloperLogo className="h-3.5 sm:h-4 w-auto opacity-90" />
            <span aria-hidden="true" className="text-white/30">
              ·
            </span>
            <span>RERA {SITE.rera}</span>
          </div>
        </div>

        {/* 12-Column Asymmetric Architectural Showcase */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center">
          {/* Left Column: Monumental Typography, CTAs & Key Figures */}
          <div data-reveal className="lg:col-span-7 space-y-7">
            <div>
              <span className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-white/[0.05] border border-[#C9A46A]/45 text-[10px] sm:text-[11px] font-medium tracking-[0.2em] uppercase text-[#C9A46A] backdrop-blur-sm">
                <span className="text-[#C9A46A]" aria-hidden="true">✦</span>
                Gujarat&apos;s First Iconic Residential Landmark
              </span>
            </div>

            <h1
              id="home-main-heading"
              className="heading-editorial text-5xl sm:text-6xl md:text-7xl xl:text-[5.5rem] text-white font-normal tracking-tight leading-[1.01]"
            >
              Harmony{' '}
              <span className="block sm:inline italic font-light text-[#C9A46A]">Harikesh</span>
            </h1>

            <p className="text-base sm:text-lg md:text-xl text-white/80 font-light max-w-xl leading-relaxed">
              An architectural marvel of 31-storey towers crafted for pure spatial volume,
              suspended skywalks, and 360° panoramic skies over Ahmedabad.
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 sm:gap-4 pt-1">
              <ContactTriggerButton
                action="private_viewing"
                source="Homepage Intro"
                className="btn btn-primary w-full sm:w-auto"
              >
                Book a Private Viewing
                <svg
                  className="btn-arrow"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={1.5}
                  aria-hidden="true"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12h15m0 0l-6.75-6.75M19.5 12l-6.75 6.75" />
                </svg>
              </ContactTriggerButton>
              <a href="tel:9998906506" className="btn btn-glass w-full sm:w-auto">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.5}
                  className="w-4 h-4 text-[#C9A46A]"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z"
                  />
                </svg>
                Call {CONTACT.phoneDisplay}
              </a>
            </div>

            {/* Architectural Stat Ledger */}
            <dl className="grid grid-cols-3 gap-4 sm:gap-8 pt-8 mt-2 border-t border-white/10 max-w-lg">
              {KEY_STATS.map((stat) => (
                <div key={stat.label}>
                  <dd className="heading-editorial text-3xl sm:text-4xl text-[#C9A46A] leading-none">
                    {stat.value}
                  </dd>
                  <dt className="mt-2 text-[10px] sm:text-[11px] font-mono tracking-[0.18em] uppercase text-white/65">
                    {stat.label}
                  </dt>
                </div>
              ))}
            </dl>
          </div>

          {/* Right Column: Sculpted Architectural Elevation Plate */}
          <div data-reveal className="lg:col-span-5 relative lg:pl-4">
            <div
              aria-hidden="true"
              className="hidden sm:block absolute -top-8 -right-8 w-56 h-56 rounded-full border border-[#C9A46A]/15 pointer-events-none"
            />

            <div className="relative media-frame media-zoom aspect-[4/5] w-full rounded-[var(--radius-lg)] border border-[#C9A46A]/30 shadow-[0_30px_80px_-24px_rgba(0,0,0,0.85)] overflow-hidden bg-[#17191B]">
              <Image
                src={MEDIA.towers.angled}
                alt="Harmony Harikesh — 31-storey monolithic tower facade"
                fill
                className="object-cover object-center"
                sizes="(max-width: 1024px) 100vw, 42vw"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#101820]/85 via-transparent to-[#101820]/20 pointer-events-none"
              />

              <div className="absolute top-4 right-4 px-3.5 py-1.5 rounded-full bg-[#101820]/80 backdrop-blur-md border border-[#C9A46A]/40 text-[9px] font-mono tracking-[0.22em] uppercase text-[#C9A46A]">
                31-Storey Elevation
              </div>

              <Link
                href={ROUTES.residences}
                className="group absolute bottom-4 inset-x-4 z-20 flex items-center gap-3.5 p-3 pr-4 rounded-[var(--radius-md)] bg-[#101820]/88 backdrop-blur-xl border border-[#C9A46A]/35 shadow-[0_16px_40px_-12px_rgba(0,0,0,0.8)] hover:border-[#C9A46A] transition-all duration-400"
              >
                <Image
                  src={MEDIA.campaigns.dhruvik.stills[1]}
                  alt="4 BHK Sky Living room interior"
                  width={160}
                  height={200}
                  loading="eager"
                  className="w-14 h-16 sm:w-16 sm:h-20 rounded-[var(--radius-sm)] object-cover shrink-0 border border-white/15 transition-transform duration-500 group-hover:scale-105"
                />
                <div className="flex flex-col min-w-0 flex-1">
                  <span className="inline-flex items-center gap-1.5 text-[9px] font-mono tracking-[0.2em] uppercase text-emerald-400 mb-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
                    {SITE.status}
                  </span>
                  <span className="heading-editorial text-lg sm:text-xl text-white leading-tight truncate">
                    4 BHK Sky Living
                  </span>
                  <span className="text-[10px] tracking-[0.16em] uppercase text-[#C9A46A] mt-1 inline-flex items-center gap-1.5">
                    <span>Explore Interiors</span>
                    <span className="transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true">
                      →
                    </span>
                  </span>
                </div>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
