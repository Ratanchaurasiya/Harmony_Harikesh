import Image from 'next/image';
import Link from '@/components/common/AppLink';
import ContactTriggerButton from '@/components/contact/ContactTriggerButton';
import { CONTACT, HIGHLIGHTS, MEDIA, ROUTES, SITE } from '@/lib/constants';

/**
 * Sections 3, 4 & 5 — Continuous Architectural Story integrated directly into the Homepage:
 * - Section 3: Architectural Vision (#architectural-vision)
 * - Section 4: The Towers (#the-towers)
 * - Section 5: Suspended Skywalk (#suspended-skywalk)
 */
export default function HomeArchitecturalStory() {
  return (
    <>
      {/* ════════════════════════════════════════════════════════════════════
          SECTION 3 — ARCHITECTURAL VISION
          ════════════════════════════════════════════════════════════════════ */}
      <section
        id="architectural-vision"
        data-section="architecture"
        aria-labelledby="architectural-vision-heading"
        className="relative bg-[#F7F4EE] text-[#17191B] overflow-hidden"
      >
        <div className="content-max pt-20 sm:pt-24 md:pt-32 pb-12 md:pb-16">
          <div
            data-reveal
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end border-b border-[#DDD5C7] pb-10"
          >
            <div className="lg:col-span-7">
              <span className="eyebrow mb-4">Chapter 01 — Architectural Vision</span>
              <h2
                id="architectural-vision-heading"
                className="heading-editorial text-4xl sm:text-5xl md:text-7xl text-[#17191B] font-normal tracking-tight leading-[1.04]"
              >
                Monumental Form,{' '}
                <span className="italic text-accent-ink">Built for Light.</span>
              </h2>
            </div>
            <p className="lg:col-span-5 text-lead">
              Three 31-storey monolithic towers linked by Gujarat&apos;s first iconic suspended skywalk —
              conceived around pure spatial volume, cross-ventilation, and enduring architectural proportion.
            </p>
          </div>

          {/* Hairline Architectural Facts Ledger */}
          <dl
            data-reveal
            className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-px bg-[#DDD5C7] border border-[#DDD5C7] mt-10 rounded-[var(--radius-md)] overflow-hidden"
          >
            {HIGHLIGHTS.map((h) => (
              <div
                key={h.label}
                className="bg-[#F7F4EE] px-5 py-6 md:py-8 flex flex-col gap-1.5 last:col-span-2 sm:last:col-span-1"
              >
                <dt className="order-2 text-[10px] sm:text-[11px] tracking-[0.2em] uppercase text-muted">
                  {h.label}
                </dt>
                <dd className="order-1 heading-editorial text-3xl md:text-4xl text-[#17191B]">{h.value}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Asymmetric Editorial Stage A — Double-Height Entrance Foyer */}
        <div className="arch-journey-stage relative w-full py-10 md:py-16">
          <div className="content-max">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center">
              <div className="lg:col-span-4 arch-content-plate space-y-5 order-2 lg:order-1">
                <div className="w-10 h-px bg-[#C9A46A]" aria-hidden="true" />
                <span className="text-[10px] font-mono tracking-[0.22em] uppercase text-accent-ink block">
                  01 · The Arrival
                </span>
                <h3 className="heading-editorial text-3xl sm:text-4xl text-[#17191B] font-normal leading-snug">
                  Volumetric Grandeur &amp; Textured Craft
                </h3>
                <p className="text-sm sm:text-base text-muted font-light leading-relaxed">
                  Step into a grand entrance foyer defined by soaring double-height proportions, woven bronze
                  metallic screens, and acoustic serenity that gently separates the city from home.
                </p>
                <blockquote className="pl-5 border-l-2 border-[#C9A46A] text-sm text-[#17191B]/85 italic leading-relaxed">
                  &ldquo;A tranquil architectural prelude designed to welcome you home with quiet authority.&rdquo;
                </blockquote>
              </div>

              <div className="lg:col-span-8 arch-visual-frame media-frame relative aspect-[16/10] sm:aspect-[20/11] rounded-[var(--radius-md)] shadow-[var(--shadow-lift)] order-1 lg:order-2">
                <Image
                  src={MEDIA.architecture.entrance}
                  alt="Harmony Harikesh — Double-height grand entrance foyer interior"
                  fill
                  className="arch-img object-cover object-center will-change-transform"
                  sizes="(max-width: 1024px) 100vw, 66vw"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#101820]/50 via-transparent to-transparent pointer-events-none" />
                <span className="absolute bottom-4 left-5 text-[10px] font-mono tracking-[0.2em] text-white/90 uppercase">
                  Double-Height Entrance Foyer
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Asymmetric Editorial Stage B — Private Clubhouse Sanctuary */}
        <div className="arch-journey-stage relative w-full bg-[#EFEAE0] py-16 md:py-24 mt-8 border-t border-[#DDD5C7]">
          <div className="content-max">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center">
              <div className="lg:col-span-8 arch-visual-frame media-frame relative aspect-[16/10] sm:aspect-[20/11] rounded-[var(--radius-md)] shadow-[var(--shadow-lift)]">
                <Image
                  src={MEDIA.architecture.clubhouse}
                  alt="Harmony Harikesh — Exclusive private clubhouse sanctuary lit for the evening"
                  fill
                  className="arch-img object-cover object-center will-change-transform"
                  sizes="(max-width: 1024px) 100vw, 66vw"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#101820]/55 via-transparent to-transparent pointer-events-none" />
                <span className="absolute bottom-4 left-5 text-[10px] font-mono tracking-[0.2em] text-white/90 uppercase">
                  The Residents&apos; Clubhouse Lounge
                </span>
              </div>

              <div className="lg:col-span-4 arch-content-plate space-y-5">
                <div className="w-10 h-px bg-[#C9A46A]" aria-hidden="true" />
                <span className="text-[10px] font-mono tracking-[0.22em] uppercase text-accent-ink block">
                  02 · Hospitality &amp; Leisure
                </span>
                <h3 className="heading-editorial text-3xl sm:text-4xl text-[#17191B] font-normal leading-snug">
                  The Private Clubhouse Sanctuary
                </h3>
                <p className="text-sm sm:text-base text-muted font-light leading-relaxed">
                  An evening retreat bathed in warm architectural lighting — deep seating lounges, bespoke walnut
                  millwork, and private hosting spaces reserved exclusively for Harmony Harikesh families.
                </p>
                <ul className="space-y-2.5 pt-2 border-t border-[#DDD5C7] text-xs sm:text-sm text-[#17191B]/85">
                  {[
                    'Private Entertainment Suites',
                    'Dedicated Fitness & Wellness Floor',
                    'Bespoke Indoor Sports Arena',
                  ].map((item) => (
                    <li key={item} className="flex items-center gap-3">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#C9A46A]" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════════════
          SECTION 4 — STRUCTURAL SIGNATURE (WIREFRAME ELEVATION)
          ════════════════════════════════════════════════════════════════════ */}
      <section
        id="the-towers"
        aria-labelledby="the-towers-heading"
        className="relative bg-[#101820] text-white section-padding overflow-hidden"
      >
        <div className="content-max">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <div data-reveal className="lg:col-span-7">
              <div className="relative aspect-[16/11] w-full rounded-[var(--radius-lg)] overflow-hidden bg-[#070A10] border border-[#C9A46A]/25 shadow-[0_24px_70px_-20px_rgba(0,0,0,0.85)] p-3 sm:p-6">
                <div className="relative w-full h-full">
                  <Image
                    src={MEDIA.neonBackground}
                    alt="Harmony Harikesh — 31-Storey Illuminated Architectural Wireframe Elevation"
                    fill
                    className="object-contain object-center"
                    sizes="(max-width: 1024px) 100vw, 58vw"
                  />
                </div>
                <span className="absolute bottom-3 left-4 text-[9px] sm:text-[10px] font-mono tracking-[0.22em] uppercase text-[#C9A46A]/85">
                  Elevation Blueprint · 31 Storeys · 3 Towers · Skybridge
                </span>
              </div>
            </div>

            <div data-reveal className="lg:col-span-5 space-y-6">
              <span className="eyebrow eyebrow-light">Chapter 02 — Structural Signature</span>
              <h2
                id="the-towers-heading"
                className="heading-editorial text-3xl sm:text-5xl text-white font-normal leading-tight"
              >
                Identity Of <span className="italic text-[#C9A46A]">Science City</span>
              </h2>
              <p className="text-sm sm:text-base text-white/75 font-light leading-relaxed">
                Every elevation is composed as a timeless silhouette against northwest Ahmedabad — uniting structural
                precision, deep shaded balconies, and rooftop skywalk engineering.
              </p>

              <dl className="grid grid-cols-2 gap-4 pt-4 border-t border-white/10">
                <div className="p-4 rounded-[var(--radius-sm)] bg-white/[0.03] border border-white/10">
                  <dt className="text-[10px] font-mono tracking-[0.18em] uppercase text-[#C9A46A] mb-1">
                    Elevation
                  </dt>
                  <dd className="heading-editorial text-2xl text-white">31 Storeys</dd>
                </div>
                <div className="p-4 rounded-[var(--radius-sm)] bg-white/[0.03] border border-white/10">
                  <dt className="text-[10px] font-mono tracking-[0.18em] uppercase text-[#C9A46A] mb-1">
                    Composition
                  </dt>
                  <dd className="heading-editorial text-2xl text-white">3 Towers</dd>
                </div>
                <div className="p-4 rounded-[var(--radius-sm)] bg-white/[0.03] border border-white/10">
                  <dt className="text-[10px] font-mono tracking-[0.18em] uppercase text-[#C9A46A] mb-1">
                    Residence
                  </dt>
                  <dd className="heading-editorial text-xl text-white">{SITE.type}</dd>
                </div>
                <div className="p-4 rounded-[var(--radius-sm)] bg-white/[0.03] border border-white/10">
                  <dt className="text-[10px] font-mono tracking-[0.18em] uppercase text-[#C9A46A] mb-1">
                    Horizon
                  </dt>
                  <dd className="heading-editorial text-xl text-white">360° Airspace</dd>
                </div>
              </dl>

              <div className="pt-2 flex flex-wrap items-center gap-4">
                <Link href={ROUTES.location} className="btn btn-glass">
                  Explore Science City Location
                </Link>
                <a
                  href={`tel:${CONTACT.phone}`}
                  className="text-xs font-mono tracking-[0.18em] uppercase text-[#C9A46A] hover:text-white transition-colors"
                >
                  Call {CONTACT.phoneDisplay}
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════════════
          SECTION 5 — SUSPENDED SKYWALK
          ════════════════════════════════════════════════════════════════════ */}
      <section
        id="suspended-skywalk"
        aria-labelledby="skywalk-heading"
        className="relative bg-[#17191B] text-white section-padding overflow-hidden border-t border-[#C9A46A]/20"
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none bg-[radial-gradient(60%_50%_at_50%_0%,rgba(201,164,106,0.14),transparent_70%)]"
        />

        <div className="content-max relative z-10">
          <div data-reveal className="text-center max-w-3xl mx-auto mb-12 sm:mb-16">
            <span className="eyebrow eyebrow-light justify-center mb-4">Chapter 03 — Iconic Engineering</span>
            <h2
              id="skywalk-heading"
              className="heading-editorial text-4xl sm:text-5xl md:text-7xl text-white font-normal leading-[1.05] mb-5"
            >
              The Suspended <span className="italic font-light text-[#C9A46A]">Skywalk</span>
            </h2>
            <p className="text-base sm:text-lg text-white/75 font-light leading-relaxed">
              Gujarat&apos;s first architectural skywalk suspended hundreds of feet in the air — seamlessly
              connecting all three 31-storey towers into one elevated panoramic rooftop sanctuary.
            </p>
          </div>

          {/* Ultra-Wide Aerial Sky Deck Panorama */}
          <div
            data-reveal
            className="arch-journey-stage relative w-full aspect-[4/3] sm:aspect-[22/9] rounded-[var(--radius-lg)] overflow-hidden border border-[#C9A46A]/25 shadow-[0_28px_80px_-24px_rgba(0,0,0,0.9)] mb-14 sm:mb-20"
          >
            <Image
              src={MEDIA.architecture.skyDeck}
              alt="Harmony Harikesh — Aerial perspective of the suspended skywalk and sky deck"
              fill
              className="arch-img object-cover object-center will-change-transform"
              sizes="100vw"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#17191B]/80 via-transparent to-transparent pointer-events-none" />
            <div className="absolute bottom-5 left-5 right-5 sm:bottom-7 sm:left-8 sm:right-8 flex items-end justify-between text-[10px] font-mono tracking-[0.2em] uppercase text-white/85">
              <span className="text-[#C9A46A]">Aerial Perspective — Suspended Sky Deck</span>
              <span className="hidden sm:inline">3 Towers · Continuous Elevated Horizon</span>
            </div>
          </div>

          {/* Asymmetric Skywalk Architectural Feature (Pure Architecture — Zero Influencer Content) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
            <div data-reveal className="lg:col-span-6 space-y-6">
              <div className="w-10 h-px bg-[#C9A46A]" aria-hidden="true" />
              <span className="text-[10px] font-mono tracking-[0.22em] uppercase text-[#C9A46A] block">
                Walk Above the Horizon
              </span>
              <h3 className="heading-editorial text-3xl sm:text-4xl md:text-5xl text-white font-normal leading-snug">
                A Rooftop Promenade <span className="italic text-[#C9A46A]">in the Sky</span>
              </h3>
              <p className="text-sm sm:text-base text-white/75 font-light leading-relaxed">
                More than an architectural signature, the skywalk transforms the summit of Harmony Harikesh into an
                open-air social and contemplative promenade — offering uninterrupted evening breezes and 360° views
                across Ahmedabad.
              </p>

              <ul className="divide-y divide-white/10 border-y border-white/10 text-sm text-white/85">
                {[
                  'Direct rooftop skybridge linking all three 31-storey towers',
                  'Panoramic 360° elevated views over Science City Road',
                  'Curated open-air sky deck & evening leisure destination',
                ].map((point, idx) => (
                  <li key={point} className="flex items-center gap-4 py-4">
                    <span className="text-[11px] font-mono text-[#C9A46A] w-6">0{idx + 1}</span>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>

              <div className="pt-2 flex flex-wrap gap-3">
                <ContactTriggerButton
                  action="site_visit"
                  source="Suspended Skywalk Section"
                  className="btn btn-primary"
                >
                  Experience the Skywalk On Site
                </ContactTriggerButton>
                <Link href={ROUTES.residences} className="btn btn-glass">
                  Explore 4 BHK Residences
                </Link>
              </div>
            </div>

            <div data-reveal className="lg:col-span-6">
              <div className="media-frame media-zoom relative aspect-[4/3] w-full rounded-[var(--radius-lg)] overflow-hidden border border-[#C9A46A]/25 shadow-[0_24px_70px_-20px_rgba(0,0,0,0.85)]">
                <Image
                  src={MEDIA.towers.front}
                  alt="Harmony Harikesh — Three 31-storey towers united by the elevated suspended skywalk"
                  fill
                  className="object-cover object-center"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#17191B]/75 via-transparent to-transparent pointer-events-none" />
                <span className="absolute bottom-4 left-5 text-[10px] font-mono tracking-[0.2em] uppercase text-[#C9A46A]">
                  Suspended Skybridge · 31st-Storey Horizon
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
