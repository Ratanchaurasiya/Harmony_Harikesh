import type { Metadata } from 'next';
import Image from 'next/image';
import Link from '@/components/common/AppLink';
import PageHero from '@/components/common/PageHero';
import BreadcrumbJsonLd from '@/components/common/BreadcrumbJsonLd';
import ResidenceConfigurations from '@/components/residences/ResidenceConfigurations';
import S09_MoveSettlePointReveal from '@/components/sections/S09_MoveSettlePointReveal';
import BrochureSection from '@/components/brochure/BrochureSection';
import ContactTriggerButton from '@/components/contact/ContactTriggerButton';
import { MEDIA, ROUTES, SITE } from '@/lib/constants';

export const metadata: Metadata = {
  title: 'Residences — 4 BHK Sky Living & 2 Living Room Concept',
  description:
    'Discover ready-to-move 4 BHK Sky Living residences at Harmony Harikesh, Science City Road, Ahmedabad. Featuring the expansive 2 Living Room Concept, 360° panoramic views, private clubhouse, and suspended skywalk.',
  alternates: { canonical: ROUTES.residences },
  openGraph: {
    title: '4 BHK Sky Living Residences | Harmony Harikesh',
    description:
      'Ready-to-move 4 BHK Sky Living residences with 2 Living Room Concept and 360° panoramic views at Science City Road, Ahmedabad.',
    url: ROUTES.residences,
    images: [{ url: MEDIA.campaigns.dhruvik.stills[1], alt: '4 BHK Sky Living room at Harmony Harikesh' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: '4 BHK Sky Living Residences | Harmony Harikesh',
    description:
      'Ready-to-move 4 BHK Sky Living residences with 2 Living Room Concept and 360° panoramic views at Science City Road, Ahmedabad.',
    images: [MEDIA.campaigns.dhruvik.stills[1]],
  },
};

const AMENITY_HIGHLIGHTS = [
  {
    title: 'Suspended Sky Deck',
    subtitle: 'Elevated Rooftop Destination',
    description: 'Open-air rooftop skywalk and sky deck linking all three 31-storey towers above Ahmedabad.',
    image: MEDIA.architecture.skyDeck,
    alt: 'Aerial view of Harmony Harikesh sky deck amenities',
  },
  {
    title: 'Residents’ Clubhouse Lounge',
    subtitle: 'Private Hospitality & Hosting',
    description: 'Warmly illuminated private lounge with bespoke walnut millwork and entertainment suites.',
    image: MEDIA.architecture.clubhouse,
    alt: 'Private residents clubhouse lounge lit for the evening',
  },
  {
    title: 'Double-Height Entrance Foyer',
    subtitle: 'Architectural Arrival',
    description: 'Soaring proportions and woven bronze metallic screens offering acoustic calm from the moment you arrive.',
    image: MEDIA.architecture.entrance,
    alt: 'Double-height grand entrance foyer at Harmony Harikesh',
  },
  {
    title: 'Sports & Children’s Recreation',
    subtitle: 'Podium & Ground Amenities',
    description: 'Dedicated fitness & wellness floor, indoor sports arena, outdoor sports court, and children’s play area.',
    image: MEDIA.campaigns.nidhi.stills[9],
    alt: 'Sports court within the podium amenities at Harmony Harikesh',
  },
];

export default function ResidencesPage() {
  return (
    <>
      <PageHero
        eyebrow={`${SITE.type} · ${SITE.status}`}
        title="Beyond"
        accentWord="Living."
        description="Ready-to-move 4 BHK Sky Living residences conceived around an expansive 2 Living Room Concept, generous master suites, and unobstructed 360° horizons over Science City Road."
        imageSrc={MEDIA.campaigns.dhruvik.stills[1]}
        imageAlt="Sunlit 4 BHK living room with full-height windows at Harmony Harikesh"
        breadcrumb="Residences"
        metaRight="4 BHK Sky Living · 2 Living Room Concept"
        ctaLabel="Book a Private Viewing"
        ctaAction="private_viewing"
        secondaryCtaLabel="Request Floor Plans"
        secondaryCtaAction="floor_plans"
      />

      {/* Signature Living Experience Editorial */}
      <S09_MoveSettlePointReveal />

      {/* Interactive Spatial Configurations & Floor Plan Inquiry */}
      <ResidenceConfigurations />

      {/* Pure Architectural Interior Craftsmanship Showcase (Zero Influencer Content) */}
      <section aria-labelledby="walkthrough-heading" className="section-padding bg-[#101820] text-white">
        <div className="content-max">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            <div data-reveal className="lg:col-span-6 space-y-6">
              <span className="eyebrow eyebrow-light">Interior Craftsmanship</span>
              <h2 id="walkthrough-heading" className="heading-editorial text-4xl sm:text-5xl md:text-6xl text-white">
                Step Inside <span className="italic text-[#C9A46A]">4 BHK Sky Living</span>
              </h2>
              <p className="text-white/75 font-light leading-relaxed max-w-lg">
                Experience the spatial warmth, sunlit double living rooms, timber-panelled master suites, and
                unobstructed horizons designed for refined multigenerational living at Harmony Harikesh.
              </p>

              <div className="grid grid-cols-3 gap-3 pt-4">
                {[
                  MEDIA.campaigns.dhruvik.stills[1],
                  MEDIA.campaigns.dhruvik.stills[2],
                  MEDIA.campaigns.rjKunal.stills[3],
                ].map((src, i) => (
                  <div
                    key={src}
                    className="media-frame media-zoom relative aspect-[3/4] rounded-[var(--radius-sm)] bg-white/5"
                  >
                    <Image
                      src={src}
                      alt={`Harmony Harikesh 4 BHK interior detail ${i + 1}`}
                      fill
                      className="object-cover"
                      sizes="(max-width: 1024px) 30vw, 180px"
                    />
                  </div>
                ))}
              </div>

              <div className="pt-4 flex flex-wrap gap-3">
                <ContactTriggerButton
                  action="site_visit"
                  source="Residences Walkthrough"
                  className="btn btn-primary"
                >
                  Schedule an On-Site Walkthrough
                </ContactTriggerButton>
                <Link href={ROUTES.gallery} className="btn btn-glass">
                  Explore Interior Gallery
                </Link>
              </div>
            </div>

            <div data-reveal className="lg:col-span-6">
              <div className="media-frame media-zoom relative aspect-[4/5] max-w-[480px] mx-auto lg:ml-auto lg:mr-0 rounded-[var(--radius-lg)] overflow-hidden border border-[#C9A46A]/25 shadow-[0_24px_70px_-20px_rgba(0,0,0,0.85)]">
                <Image
                  src={MEDIA.campaigns.nidhi.stills[4]}
                  alt="Expansive 4 BHK Sky Living room with double living layout at Harmony Harikesh"
                  fill
                  className="object-cover object-center"
                  sizes="(max-width: 1024px) 90vw, 480px"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#101820]/75 via-transparent to-transparent pointer-events-none" />
                <span className="absolute bottom-4 left-5 text-[10px] font-mono tracking-[0.2em] uppercase text-[#C9A46A]">
                  2 Living Room Concept · Ready to Move
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Curated Residential Amenities */}
      <section aria-labelledby="amenities-heading" className="section-padding bg-[#FAF7F2]">
        <div className="content-max">
          <div data-reveal className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 pb-8 border-b border-[#E0D8CC]">
            <div>
              <span className="eyebrow mb-4">Lifestyle &amp; Sanctuary</span>
              <h2 id="amenities-heading" className="heading-editorial text-4xl sm:text-5xl md:text-6xl text-[#2C2C2C]">
                Curated <span className="italic text-accent-ink">Amenities</span>
              </h2>
            </div>
            <p className="text-lead max-w-md">
              Thoughtfully composed leisure, wellness, and social environments reserved exclusively for residents.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
            {AMENITY_HIGHLIGHTS.map((item) => (
              <article
                key={item.title}
                data-reveal
                className="group card overflow-hidden flex flex-col"
              >
                <div className="media-frame media-zoom relative aspect-[16/10] w-full">
                  <Image
                    src={item.image}
                    alt={item.alt}
                    fill
                    className="object-cover object-center"
                    sizes="(max-width: 768px) 100vw, 50vw"
                  />
                </div>
                <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <span className="text-[10px] font-mono tracking-[0.22em] uppercase text-accent-ink block mb-2">
                      {item.subtitle}
                    </span>
                    <h3 className="heading-editorial text-2xl sm:text-3xl text-[#2C2C2C] mb-2">
                      {item.title}
                    </h3>
                    <p className="text-sm text-muted font-light leading-relaxed">{item.description}</p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Gated Official Project Brochure Section */}
      <BrochureSection />
      <BreadcrumbJsonLd name="Residences" path={ROUTES.residences} />
    </>
  );
}
