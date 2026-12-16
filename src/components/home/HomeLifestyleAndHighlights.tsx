import Image from 'next/image';
import Link from 'next/link';
import ContactTriggerButton from '@/components/contact/ContactTriggerButton';
import { MEDIA, ROUTES, SITE } from '@/lib/constants';

const LIFESTYLE_PILLARS = [
  '2 Distinct Living Room Ensembles',
  '360° Panoramic Light & Airflow Exposure',
  'Suspended Skywalk Connectivity',
] as const;

const PROJECT_HIGHLIGHTS = [
  {
    index: '01',
    title: '4 BHK Sky Living',
    caption: 'Expansive 31-storey vertical residences crafted for spatial volume.',
    href: ROUTES.residences,
    cta: 'Explore Residences',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.35} className="w-5 h-5" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 21h16.5M5.25 21V6.75A1.5 1.5 0 016.75 5.25h4.5a1.5 1.5 0 011.5 1.5V21M12.75 21V10.5a1.5 1.5 0 011.5-1.5h3a1.5 1.5 0 011.5 1.5V21M8.25 9h1.5m-1.5 3h1.5m-1.5 3h1.5m6-3h1.5m-1.5 3h1.5" />
      </svg>
    ),
  },
  {
    index: '02',
    title: '2 Living Room Concept',
    caption: 'Dedicated formal reception lounge & private family sanctuary.',
    href: ROUTES.residences,
    cta: 'View Floor Layouts',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.35} className="w-5 h-5" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75A2.25 2.25 0 016 4.5h12a2.25 2.25 0 012.25 2.25v10.5A2.25 2.25 0 0118 19.5H6a2.25 2.25 0 01-2.25-2.25V6.75zM12 4.5v15M3.75 12h8.25" />
      </svg>
    ),
  },
  {
    index: '03',
    title: 'Suspended Skywalk',
    caption: 'Gujarat’s first elevated skybridge uniting all three towers.',
    href: ROUTES.skywalk,
    cta: 'Revisit Skywalk',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.35} className="w-5 h-5" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 10.5h18M4.5 10.5v8.25m15-8.25v8.25M9 10.5v8.25m6-8.25v8.25M4.5 10.5c2.25-3 5.25-4.5 7.5-4.5s5.25 1.5 7.5 4.5" />
      </svg>
    ),
  },
  {
    index: '04',
    title: 'Ready to Move',
    caption: `Immediate possession · RERA ${SITE.rera} · Science City Road.`,
    href: ROUTES.enquire,
    cta: 'Book Site Visit',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.35} className="w-5 h-5" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
  },
] as const;

/**
 * Sections 6 & 7 — Spatial Design & Lifestyle + Horizontal Project Highlights Bar.
 */
export default function HomeLifestyleAndHighlights() {
  return (
    <>
      {/* ════════════════════════════════════════════════════════════════════
          SECTION 6 — SPATIAL DESIGN & LIFESTYLE
          ════════════════════════════════════════════════════════════════════ */}
      <section
        id="spatial-lifestyle"
        aria-labelledby="spatial-lifestyle-heading"
        className="relative bg-[#F7F4EE] text-[#17191B] section-padding overflow-hidden"
      >
        <div className="content-max">
          <div
            data-reveal
            className="mb-12 md:mb-16 grid grid-cols-1 lg:grid-cols-12 gap-6 items-end border-b border-[#DDD5C7] pb-10"
          >
            <div className="lg:col-span-7">
              <span className="eyebrow mb-4">Chapter 04 — Spatial Design &amp; Lifestyle</span>
              <h2
                id="spatial-lifestyle-heading"
                className="heading-editorial text-4xl sm:text-5xl md:text-7xl text-[#17191B] font-normal leading-[1.04]"
              >
                Beyond <span className="italic text-accent-ink">Living</span>
              </h2>
            </div>
            <p className="lg:col-span-5 text-lead">
              Every square foot is orchestrated around natural daylight, cross-ventilation, and generous double
              living areas crafted for multigenerational grace.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            {/* Layered Editorial Interior Composition */}
            <div data-reveal className="lg:col-span-7 relative pb-14 sm:pb-20 pr-8 sm:pr-24">
              <div className="media-frame media-zoom relative aspect-[4/5] sm:aspect-[5/6] rounded-[var(--radius-md)] shadow-[var(--shadow-lift)]">
                <Image
                  src={MEDIA.campaigns.dhruvik.stills[1]}
                  alt="4 BHK Sky Living room at Harmony Harikesh with full-height windows"
                  fill
                  className="object-cover"
                  sizes="(max-width: 1024px) 90vw, 50vw"
                />
                <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-[#101820]/80 backdrop-blur-md text-[10px] font-mono tracking-[0.2em] text-[#C9A46A] uppercase">
                  The Living Room
                </span>
              </div>
              <div className="media-frame media-zoom absolute bottom-0 right-0 w-[48%] sm:w-[44%] aspect-[4/5] rounded-[var(--radius-md)] border-[6px] border-[#F7F4EE] shadow-[var(--shadow-lift)]">
                <Image
                  src={MEDIA.campaigns.dhruvik.stills[2]}
                  alt="Master bedroom suite with timber-panelled detailing at Harmony Harikesh"
                  fill
                  className="object-cover"
                  sizes="(max-width: 1024px) 45vw, 22vw"
                />
                <span className="absolute bottom-3 left-3 px-2.5 py-1 rounded-full bg-[#101820]/80 backdrop-blur-md text-[9px] font-mono tracking-[0.2em] text-white uppercase">
                  Master Suite
                </span>
              </div>
            </div>

            {/* Specification & Lifestyle Copy */}
            <div data-reveal className="lg:col-span-5 space-y-6">
              <div className="w-10 h-px bg-[#C9A46A]" aria-hidden="true" />
              <h3 className="heading-editorial text-3xl sm:text-4xl text-[#17191B] font-normal leading-snug">
                {SITE.type} · {SITE.features[0]}
              </h3>
              <p className="text-sm sm:text-base text-muted font-light leading-relaxed">
                Designed with an expansive 2-Living-Room concept, quiet master bedroom suites, and full-height
                glass apertures that open onto 360° unobstructed Ahmedabad skies.
              </p>

              <ul className="divide-y divide-[#DDD5C7] border-y border-[#DDD5C7]">
                {LIFESTYLE_PILLARS.map((f, i) => (
                  <li key={f} className="flex items-center gap-4 py-4 text-sm text-[#17191B]">
                    <span className="text-[11px] font-mono text-accent-ink w-6" aria-hidden="true">
                      0{i + 1}
                    </span>
                    <span>{f}</span>
                  </li>
                ))}
                <li className="flex items-center gap-4 py-4 text-sm">
                  <span className="w-6 flex" aria-hidden="true">
                    <span className="w-2 h-2 rounded-full bg-emerald-600" />
                  </span>
                  <span className="font-medium text-accent-ink">{SITE.status}</span>
                </li>
              </ul>

              <div className="pt-2 flex flex-wrap gap-3">
                <Link href={ROUTES.residences} className="btn btn-dark">
                  Explore 4 BHK Residences
                  <svg className="btn-arrow" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12h15m0 0l-6.75-6.75M19.5 12l-6.75 6.75" />
                  </svg>
                </Link>
                <ContactTriggerButton
                  action="floor_plans"
                  source="Homepage Spatial Lifestyle"
                  className="btn btn-outline"
                >
                  Request Floor Plans
                </ContactTriggerButton>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════════════
          SECTION 7 — PROJECT HIGHLIGHTS
          ════════════════════════════════════════════════════════════════════ */}
      <section
        id="project-highlights"
        aria-label="Project highlights"
        className="relative bg-[#EFEAE0] text-[#17191B] border-y border-[#DDD5C7]"
      >
        <div className="content-max py-14 sm:py-16 md:py-20">
          <div
            data-reveal
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-0 lg:divide-x lg:divide-[#DDD5C7] rounded-[var(--radius-md)] lg:border lg:border-[#DDD5C7] lg:bg-white lg:shadow-[var(--shadow-soft)] overflow-hidden"
          >
            {PROJECT_HIGHLIGHTS.map((item) => {
              const cardInner = (
                <>
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 top-0 h-[2px] bg-[#C9A46A] origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-500 ease-[var(--ease-out)]"
                  />
                  <div>
                    <div className="flex items-center justify-between mb-5">
                      <span className="w-10 h-10 rounded-full bg-[#F7F4EE] text-accent-ink flex items-center justify-center transition-colors duration-300 group-hover:bg-[#101820] group-hover:text-[#C9A46A]">
                        {item.icon}
                      </span>
                      <span className="text-[10px] font-mono tracking-[0.22em] text-light">
                        {item.index}
                      </span>
                    </div>
                    <h3 className="heading-editorial text-2xl text-[#17191B] mb-2">
                      {item.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-muted font-light leading-relaxed">
                      {item.caption}
                    </p>
                  </div>

                  <span className="mt-6 pt-4 border-t border-[#DDD5C7]/70 inline-flex items-center justify-between text-[10px] font-mono tracking-[0.2em] uppercase text-accent-ink group-hover:text-[#101820] transition-colors">
                    <span>{item.cta}</span>
                    <span className="transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true">
                      →
                    </span>
                  </span>
                </>
              );

              const cardClass =
                'group relative bg-white rounded-[var(--radius-md)] lg:rounded-none border border-[#DDD5C7] lg:border-0 p-6 sm:p-7 md:p-8 flex flex-col justify-between text-left transition-colors duration-500 hover:bg-[#F7F4EE] cursor-pointer';

              if (item.href === ROUTES.enquire) {
                return (
                  <ContactTriggerButton
                    key={item.title}
                    action="site_visit"
                    source="Project Highlights"
                    className={cardClass}
                  >
                    {cardInner}
                  </ContactTriggerButton>
                );
              }

              return (
                <Link key={item.title} href={item.href} className={cardClass}>
                  {cardInner}
                </Link>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
