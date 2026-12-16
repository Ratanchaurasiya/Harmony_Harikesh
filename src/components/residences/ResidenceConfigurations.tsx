'use client';

import { useState } from 'react';
import Image from 'next/image';
import { useContactModal } from '@/components/contact/ContactModalProvider';
import { MEDIA, SITE } from '@/lib/constants';

interface SpatialZone {
  id: string;
  label: string;
  eyebrow: string;
  title: string;
  description: string;
  highlights: string[];
  image: string;
  imageAlt: string;
  caption: string;
}

const SPATIAL_ZONES: SpatialZone[] = [
  {
    id: 'living',
    label: '2 Living Room Concept',
    eyebrow: 'Spatial Ensemble 01',
    title: 'Dual Living Rooms for Hosting & Family Serenity',
    description:
      'Designed around an expansive 2-Living-Room philosophy, every 4 BHK Sky Living residence separates formal entertaining from intimate family lounges — framed by full-height windows and panoramic light.',
    highlights: [
      'Dedicated formal reception lounge & private family living space',
      'Full-height glass apertures engineered for 360° skyline views',
      'Natural cross-ventilation and generous daylight across living zones',
      'Seamless spatial flow into dining and balcony decks',
    ],
    image: MEDIA.campaigns.nidhi.stills[4],
    imageAlt: 'Expansive furnished living room inside a 4 BHK Sky Living residence',
    caption: '4 BHK Sky Living — Dual Living Room Concept',
  },
  {
    id: 'suites',
    label: 'Master & Private Suites',
    eyebrow: 'Spatial Ensemble 02',
    title: 'Restorative Private Suites Above the City',
    description:
      'Generously proportioned bedroom suites crafted with tactile timber-panelled detailing, quiet acoustic separation, and unobstructed horizons over Science City Road.',
    highlights: [
      'Spacious 4 BHK residence layout tailored for multigenerational living',
      'Master suite with refined architectural proportions and natural light',
      'Thoughtful privacy zoning away from social hosting spaces',
      'Ready-to-move execution with enduring material craftsmanship',
    ],
    image: MEDIA.campaigns.dhruvik.stills[2],
    imageAlt: 'Master bedroom suite with timber-panelled headboard wall',
    caption: 'Master Suite — Elevated Quietude',
  },
  {
    id: 'skywalk',
    label: 'Skywalk & Horizons',
    eyebrow: 'Spatial Ensemble 03',
    title: 'Elevated Living Connected by Gujarat’s First Skywalk',
    description:
      'Step beyond your private residence into a suspended sky deck linking all three 31-storey towers — an architectural vantage point crafted for evening walks and panoramic calm.',
    highlights: [
      'Iconic suspended skywalk linking all three 31-storey towers',
      '360° panoramic views over northwest Ahmedabad',
      'Recessed facade balconies offering sheltered outdoor repose',
      'Open-air sky deck experience high above Science City Road',
    ],
    image: MEDIA.campaigns.dhruvik.stills[0],
    imageAlt: 'Aerial perspective of Harmony Harikesh towers and skywalk',
    caption: 'Suspended Skywalk & Sky Deck',
  },
  {
    id: 'clubhouse',
    label: 'Clubhouse & Podium',
    eyebrow: 'Spatial Ensemble 04',
    title: 'Private Hospitality, Wellness & Recreation',
    description:
      'From the double-height entrance foyer to the evening-lit clubhouse sanctuary, every shared space is reserved exclusively for Harmony Harikesh residents.',
    highlights: [
      'Private residents’ clubhouse lounge & entertainment suites',
      'Dedicated fitness & wellness floor and indoor sports arena',
      'Outdoor sports court & landscaped podium amenities',
      'Dedicated children’s play area among ground-floor greens',
    ],
    image: MEDIA.architecture.clubhouse,
    imageAlt: 'Harmony Harikesh private residents clubhouse lit for the evening',
    caption: 'Residents’ Clubhouse Sanctuary',
  },
];

export default function ResidenceConfigurations() {
  const { openContactModal } = useContactModal();
  const [activeId, setActiveId] = useState<string>(SPATIAL_ZONES[0].id);
  const current = SPATIAL_ZONES.find((z) => z.id === activeId) ?? SPATIAL_ZONES[0];

  return (
    <section
      aria-labelledby="configurations-heading"
      className="section-padding bg-surface border-y border-[#E0D8CC]"
    >
      <div className="content-max">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-12">
          <div>
            <span className="eyebrow mb-4">Floor Plans &amp; Spatial Architecture</span>
            <h2 id="configurations-heading" className="heading-editorial text-4xl sm:text-5xl md:text-6xl text-[#2C2C2C]">
              Crafted Around <span className="italic text-accent-ink">Volume &amp; Light</span>
            </h2>
          </div>
          <p className="text-lead max-w-md">
            Explore the signature spatial zones of {SITE.name}&apos;s {SITE.type} residences, or request the complete
            architectural floor plan dossier from our private sales desk.
          </p>
        </div>

        {/* Interactive zone selector */}
        <div
          role="tablist"
          aria-label="Residence spatial zones"
          className="inline-flex flex-wrap gap-1.5 p-1.5 rounded-2xl sm:rounded-full bg-white/80 border border-[#E0D8CC] mb-10"
        >
          {SPATIAL_ZONES.map((zone) => {
            const selected = zone.id === activeId;
            return (
              <button
                key={zone.id}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-controls={`zone-panel-${zone.id}`}
                onClick={() => setActiveId(zone.id)}
                className={`px-4 sm:px-5 py-2.5 rounded-full text-[10px] sm:text-[11px] font-medium tracking-[0.16em] uppercase transition-all duration-300 cursor-pointer ${
                  selected
                    ? 'bg-[#1A1A1A] text-white shadow-sm'
                    : 'text-[#2C2C2C]/75 hover:text-[#2C2C2C]'
                }`}
              >
                {zone.label}
              </button>
            );
          })}
        </div>

        {/* Active configuration panel */}
        <div
          id={`zone-panel-${current.id}`}
          role="tabpanel"
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center bg-white rounded-[var(--radius-lg)] p-6 sm:p-10 border border-[#E0D8CC] shadow-[var(--shadow-soft)]"
        >
          <div className="lg:col-span-7 media-frame relative aspect-[4/3] sm:aspect-[16/11] rounded-[var(--radius-md)] overflow-hidden">
            <Image
              key={current.image}
              src={current.image}
              alt={current.imageAlt}
              fill
              className="object-cover object-center lightbox-enter"
              sizes="(max-width: 1024px) 100vw, 58vw"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent pointer-events-none" />
            <span className="absolute bottom-4 left-4 right-4 text-[10px] font-mono tracking-[0.2em] uppercase text-white/90">
              {current.caption}
            </span>
          </div>

          <div className="lg:col-span-5 space-y-6">
            <div>
              <span className="text-[10px] font-mono tracking-[0.22em] uppercase text-accent-ink block mb-2">
                {current.eyebrow}
              </span>
              <h3 className="heading-editorial text-2xl sm:text-3xl text-[#2C2C2C] leading-snug">
                {current.title}
              </h3>
            </div>
            <p className="text-sm sm:text-base text-muted font-light leading-relaxed">
              {current.description}
            </p>
            <ul className="space-y-3 pt-2 border-t border-[#E0D8CC]">
              {current.highlights.map((item) => (
                <li key={item} className="flex items-start gap-3 text-sm text-[#2C2C2C]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#C09A6B] mt-2 shrink-0" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <div className="pt-2 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() =>
                  openContactModal({
                    action: 'floor_plans',
                    source: `Residences (${current.label})`,
                  })
                }
                className="btn btn-primary"
              >
                Request Floor Plans
                <svg className="btn-arrow" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12h15m0 0l-6.75-6.75M19.5 12l-6.75 6.75" />
                </svg>
              </button>
              <button
                type="button"
                onClick={() =>
                  openContactModal({
                    action: 'private_viewing',
                    source: `Residences (${current.label})`,
                  })
                }
                className="btn btn-outline"
              >
                Book Viewing
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
