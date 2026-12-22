'use client';

import { useState } from 'react';
import { useContactModal } from '@/components/contact/ContactModalProvider';
import { CONTACT, MAPS_URL } from '@/lib/constants';

interface AdvantageGroup {
  id: string;
  label: string;
  summary: string;
  items: { title: string; detail: string; tag: string }[];
}

const LOCATION_ADVANTAGES: AdvantageGroup[] = [
  {
    id: 'connectivity',
    label: 'Arterial Connectivity',
    summary:
      'Positioned directly on Science City Road with seamless east-west linkage between S.G. Highway and S.P. Ring Road.',
    items: [
      {
        title: 'Science City Road',
        detail: 'Primary address avenue lined with premium residential and urban infrastructure in northwest Ahmedabad.',
        tag: 'Primary Artery',
      },
      {
        title: 'S.G. Highway Corridor',
        detail: 'Direct arterial access to Ahmedabad’s premier commercial, hospitality, and business spine.',
        tag: 'East Corridor',
      },
      {
        title: 'S.P. Ring Road',
        detail: 'Rapid peripheral beltway connecting northwest Ahmedabad to key city gateways and industrial hubs.',
        tag: 'West Corridor',
      },
    ],
  },
  {
    id: 'landmarks',
    label: 'Civic & Cultural Landmarks',
    summary:
      'Anchored by one of Gujarat’s most recognizable educational and cultural destinations in a refined low-congestion neighbourhood.',
    items: [
      {
        title: 'Gujarat Science City',
        detail: 'Iconic civic landmark and green cultural destination situated along the very same arterial boulevard.',
        tag: 'Civic Landmark',
      },
      {
        title: 'Northwest Ahmedabad Skyline',
        detail: 'An elevated residential district prized for wide planned roads and unobstructed horizon views.',
        tag: 'Urban Planning',
      },
      {
        title: 'Bhadaj & Hebatpur Enclave',
        detail: 'Surrounded by Ahmedabad’s fastest-maturing luxury residential neighbourhoods and landscaped avenues.',
        tag: 'Neighbourhood',
      },
    ],
  },
  {
    id: 'essentials',
    label: 'Education & Healthcare',
    summary:
      'Everyday convenience for multigenerational families with reputed schools, universities, and multi-specialty healthcare across the Science City–S.G. Highway belt.',
    items: [
      {
        title: 'Leading Schools & Campuses',
        detail: 'Convenient access to established international and CBSE schools across Science City, Thaltej, and S.G. Highway.',
        tag: 'Education',
      },
      {
        title: 'Multi-Specialty Hospitals',
        detail: 'Well-served by leading healthcare centres and specialty clinics along S.G. Highway and Sola.',
        tag: 'Healthcare',
      },
      {
        title: 'Everyday Family Conveniences',
        detail: 'Banks, fine grocers, pharmacies, and wellness studios situated along Science City Road.',
        tag: 'Daily Living',
      },
    ],
  },
  {
    id: 'lifestyle',
    label: 'Dining, Retail & Leisure',
    summary:
      'Effortless reach to fine dining, boutique cafés, luxury hospitality, and premier retail avenues in West Ahmedabad.',
    items: [
      {
        title: 'S.G. Highway Hospitality Belt',
        detail: 'Close connectivity to five-star hotels, business lounges, and signature dining destinations.',
        tag: 'Hospitality',
      },
      {
        title: 'Science City & Thaltej Retail',
        detail: 'Vibrant avenue of cafés, designer boutiques, and contemporary lifestyle plazas.',
        tag: 'Lifestyle',
      },
      {
        title: 'Recreation & Green Spaces',
        detail: 'Access to urban parks, sports clubs, and Harmony Harikesh’s own elevated sky deck sanctuary.',
        tag: 'Leisure',
      },
    ],
  },
];

export default function LocationExplorer() {
  const { openContactModal } = useContactModal();
  const [activeTab, setActiveTab] = useState<string>(LOCATION_ADVANTAGES[0].id);
  const current = LOCATION_ADVANTAGES.find((g) => g.id === activeTab) ?? LOCATION_ADVANTAGES[0];

  return (
    <>
      {/* Interactive Neighbourhood & Connectivity Explorer */}
      <section aria-labelledby="connectivity-heading" className="section-padding bg-[#FAF7F2]">
        <div className="content-max">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-12">
            <div>
              <span className="eyebrow mb-4">Neighbourhood &amp; Connectivity</span>
              <h2 id="connectivity-heading" className="heading-editorial text-4xl sm:text-5xl md:text-6xl text-[#2C2C2C]">
                The Science City <span className="italic text-accent-ink">Advantage</span>
              </h2>
            </div>
            <p className="text-lead max-w-md">{current.summary}</p>
          </div>

          <div
            role="tablist"
            aria-label="Location advantages by category"
            className="inline-flex flex-wrap gap-1.5 p-1.5 rounded-2xl sm:rounded-full bg-surface border border-[#E0D8CC] mb-10"
          >
            {LOCATION_ADVANTAGES.map((group) => {
              const selected = group.id === activeTab;
              return (
                <button
                  key={group.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveTab(group.id)}
                  className={`px-4 sm:px-5 py-2.5 rounded-full text-[10px] sm:text-[11px] font-medium tracking-[0.16em] uppercase transition-all duration-300 cursor-pointer ${
                    selected
                      ? 'bg-[#1A1A1A] text-white'
                      : 'text-[#2C2C2C]/75 hover:text-[#2C2C2C]'
                  }`}
                >
                  {group.label}
                </button>
              );
            })}
          </div>

          <div role="tabpanel" className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {current.items.map((item, idx) => (
              <article
                key={item.title}
                className="card p-7 sm:p-8 flex flex-col justify-between gap-6 transition-transform duration-500 hover:-translate-y-1"
              >
                <div>
                  <div className="flex items-center justify-between gap-3 mb-6">
                    <span className="text-[10px] font-mono tracking-[0.22em] uppercase text-accent-ink">
                      0{idx + 1} · {item.tag}
                    </span>
                    <span className="w-2 h-2 rounded-full bg-[#C09A6B]" aria-hidden="true" />
                  </div>
                  <h3 className="heading-editorial text-2xl sm:text-3xl text-[#2C2C2C] mb-3">{item.title}</h3>
                  <p className="text-sm text-muted font-light leading-relaxed">{item.detail}</p>
                </div>
                <div className="pt-4 border-t border-[#E0D8CC] text-[10px] font-mono tracking-[0.18em] uppercase text-light">
                  Science City Road · Ahmedabad
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive Google Maps Integration */}
      <section aria-labelledby="google-map-heading" className="section-padding bg-surface border-t border-[#E0D8CC]">
        <div className="content-max">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <span className="eyebrow mb-4">Interactive Map</span>
              <h2 id="google-map-heading" className="heading-editorial text-4xl sm:text-5xl text-[#2C2C2C]">
                Navigate to <span className="italic text-accent-ink">Harmony Harikesh</span>
              </h2>
            </div>
            <div className="flex flex-wrap gap-3">
              <a
                href={MAPS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-dark"
              >
                Open in Google Maps
                <svg className="btn-arrow" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 19.5l15-15m0 0H8.25m11.25 0v11.25" />
                </svg>
              </a>
              <button
                type="button"
                onClick={() => openContactModal({ action: 'site_visit', source: 'Location Map' })}
                className="btn btn-outline"
              >
                Schedule Site Visit
              </button>
            </div>
          </div>

          <div className="rounded-[var(--radius-lg)] overflow-hidden border border-[#E0D8CC] shadow-[var(--shadow-lift)] bg-[#0E0F12]">
            <div className="flex flex-wrap items-center justify-between gap-4 px-5 sm:px-8 py-4 bg-[#1A1A1A] text-white/80 text-[10px] sm:text-[11px] font-mono tracking-[0.2em] uppercase">
              <span>{CONTACT.address}</span>
              <div className="flex items-center gap-4">
                <a href={`tel:${CONTACT.phone}`} className="text-[#E6CFA8] hover:text-white transition-colors">
                  {CONTACT.phoneDisplay}
                </a>
                <button
                  type="button"
                  onClick={() => openContactModal({ action: 'whatsapp', source: 'Location Map Bar' })}
                  className="hover:text-white transition-colors uppercase cursor-pointer"
                >
                  WhatsApp →
                </button>
              </div>
            </div>
            <iframe
              title="Harmony Harikesh on Google Maps — Science City Road, Ahmedabad"
              src="https://maps.google.com/maps?q=Harmony+Harikesh+Science+City+Road+Ahmedabad&t=&z=15&ie=UTF8&iwloc=&output=embed"
              className="w-full h-[380px] sm:h-[460px] lg:h-[520px] border-0 block"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"
              allowFullScreen
            />
          </div>
        </div>
      </section>
    </>
  );
}
