import Image from 'next/image';
import Link from '@/components/common/AppLink';
import ContactTriggerButton from '@/components/contact/ContactTriggerButton';
import { MEDIA, ROUTES, SITE } from '@/lib/constants';

const FEATURES = [
  '2 Distinct Living Room Ensembles',
  '360° Panoramic Light & Airflow Exposure',
  'Suspended Skywalk Connectivity',
];

export default function S09_MoveSettlePointReveal() {
  return (
    <section
      id="lifestyle"
      data-section="move-settle-point-reveal"
      aria-labelledby="lifestyle-heading"
      className="relative w-full bg-[#FAF7F2] overflow-hidden section-padding"
    >
      <div className="relative w-full">
        <div className="reveal-content-container relative w-full">
          <div className="content-max">
            {/* Section heading */}
            <div className="mb-12 md:mb-16 grid grid-cols-1 lg:grid-cols-12 gap-6 items-end border-b border-[#E0D8CC] pb-10">
              <div className="lg:col-span-7">
                <span className="eyebrow mb-4">Fig. 05 — The Living Experience</span>
                <h2
                  id="lifestyle-heading"
                  className="heading-editorial text-4xl sm:text-5xl md:text-7xl text-[#2C2C2C] font-normal"
                >
                  Beyond <span className="italic text-accent-ink">Living</span>
                </h2>
              </div>
              <p className="lg:col-span-5 text-lead">
                Where every square foot is orchestrated around natural light, cross-ventilation,
                and generous double living areas crafted for multigenerational elegance.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
              {/* Layered interior imagery */}
              <div className="lg:col-span-7 relative pb-16 sm:pb-20 pr-10 sm:pr-24">
                <div className="media-frame media-zoom relative aspect-[4/5] sm:aspect-[5/6] rounded-[var(--radius-md)] shadow-[var(--shadow-lift)]">
                  <Image
                    src={MEDIA.campaigns.dhruvik.stills[1]}
                    alt="Living room at Harmony Harikesh with full-height windows"
                    fill
                    className="object-cover"
                    sizes="(max-width: 1024px) 90vw, 50vw"
                  />
                  <span className="absolute top-4 left-4 px-3 py-1 rounded-full glass-dark text-[10px] font-mono tracking-widest text-white uppercase">
                    The Living Room
                  </span>
                </div>
                <div className="media-frame media-zoom absolute bottom-0 right-0 w-[48%] sm:w-[44%] aspect-[4/5] rounded-[var(--radius-md)] border-[6px] border-[#FAF7F2] shadow-[var(--shadow-lift)]">
                  <Image
                    src={MEDIA.campaigns.dhruvik.stills[2]}
                    alt="Master bedroom suite at Harmony Harikesh"
                    fill
                    className="object-cover"
                    sizes="(max-width: 1024px) 45vw, 22vw"
                  />
                  <span className="absolute bottom-3 left-3 px-2.5 py-1 rounded-full glass-dark text-[9px] font-mono tracking-widest text-white uppercase">
                    Master Suite
                  </span>
                </div>
              </div>

              {/* Specification & callouts */}
              <div className="lg:col-span-5 space-y-6">
                <div className="w-10 h-px bg-[#C09A6B]" aria-hidden="true" />
                <h3 className="heading-editorial text-3xl sm:text-4xl text-[#2C2C2C] font-normal leading-snug">
                  {SITE.type}
                </h3>
                <p className="text-sm sm:text-base text-muted font-light leading-relaxed">
                  Engineered with an expansive 2-Living-Room concept, generous master suites,
                  and full-length glass apertures capturing 360° unobstructed Ahmedabad horizons.
                </p>

                <ul className="divide-y divide-[#E0D8CC] border-y border-[#E0D8CC]">
                  {FEATURES.map((f, i) => (
                    <li key={f} className="flex items-center gap-4 py-4 text-sm text-[#2C2C2C]">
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
                  <ContactTriggerButton
                    action="private_viewing"
                    source="Residences Editorial"
                    className="btn btn-dark"
                  >
                    Schedule a Private Viewing
                    <svg className="btn-arrow" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12h15m0 0l-6.75-6.75M19.5 12l-6.75 6.75" />
                    </svg>
                  </ContactTriggerButton>
                  <Link href={ROUTES.gallery} className="btn btn-outline">
                    View Gallery
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
