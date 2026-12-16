import ContactTriggerButton from '@/components/contact/ContactTriggerButton';
import { CONTACT, MAPS_URL, SITE } from '@/lib/constants';

/* Map geometry in fractions of the viewBox so desktop and mobile share one drawing. */
type Pt = [number, number];
const ROADS = {
  spRing: [[0.13, 0.02], [0.21, 0.98]] as Pt[],
  sgHighway: [[0.83, 0.02], [0.86, 0.98]] as Pt[],
  scienceCity: [[0.165, 0.62], [0.52, 0.56], [0.842, 0.52]] as Pt[],
};
const SCIENCE_CITY: Pt = [0.235, 0.61];
const SG_JUNCTION: Pt = [0.842, 0.52];
const PROJECT: Pt = [0.52, 0.56];

function CartographicMap({ w, h, font, className }: { w: number; h: number; font: number; className?: string }) {
  const P = ([x, y]: Pt) => [x * w, y * h] as const;
  const line = (pts: Pt[]) => pts.map((p, i) => `${i ? 'L' : 'M'} ${P(p)[0]} ${P(p)[1]}`).join(' ');
  const [px, py] = P(PROJECT);
  const [sx, sy] = P(SCIENCE_CITY);
  const [jx, jy] = P(SG_JUNCTION);
  const angle = (a: Pt, b: Pt) => (Math.atan2((b[1] - a[1]) * h, (b[0] - a[0]) * w) * 180) / Math.PI;
  const labelW = font * 14.5;

  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      className={className}
      role="img"
      aria-labelledby={`map-title-${w}`}
      preserveAspectRatio="xMidYMid meet"
      fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
    >
      <title id={`map-title-${w}`}>
        Map: Harmony Harikesh on Science City Road, between Science City and the S.G. Highway, east of the S.P. Ring Road.
      </title>
      <defs>
        <pattern id={`grid-${w}`} width="40" height="40" patternUnits="userSpaceOnUse">
          <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(255,255,255,0.045)" strokeWidth="1" />
        </pattern>
        <radialGradient id={`glow-${w}`}>
          <stop offset="0" stopColor="#C09A6B" stopOpacity="0.28" />
          <stop offset="1" stopColor="#C09A6B" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width={w} height={h} fill={`url(#grid-${w})`} />
      <circle cx={px} cy={py} r={Math.min(w, h) * 0.32} fill={`url(#glow-${w})`} />

      {/* Minor street grid */}
      <g stroke="rgba(255,255,255,0.08)" strokeWidth="1" strokeDasharray="4 6" fill="none">
        <path d={line([[0.38, 0.05], [0.4, 0.95]])} />
        <path d={line([[0.66, 0.05], [0.68, 0.95]])} />
        <path d={line([[0.12, 0.3], [0.9, 0.24]])} />
        <path d={line([[0.15, 0.84], [0.9, 0.8]])} />
      </g>

      {/* Arterial roads (drawn on scroll by the controller) */}
      <path data-road d={line(ROADS.spRing)} stroke="rgba(255,255,255,0.35)" strokeWidth="2" fill="none" />
      <path data-road d={line(ROADS.sgHighway)} stroke="rgba(255,255,255,0.35)" strokeWidth="2" fill="none" />
      <path data-road d={line(ROADS.scienceCity)} stroke="#C09A6B" strokeWidth="3" fill="none" strokeLinecap="round" />

      {/* Road labels */}
      <g fill="rgba(255,255,255,0.62)" fontSize={font * 0.85} letterSpacing={font * 0.2}>
        <text
          transform={`translate(${P([0.155, 0.1])[0] + font * 0.9} ${P([0.155, 0.1])[1]}) rotate(${angle(ROADS.spRing[0], ROADS.spRing[1])})`}
        >
          S.P. RING ROAD
        </text>
        <text
          transform={`translate(${P([0.833, 0.1])[0] + font * 0.9} ${P([0.833, 0.1])[1]}) rotate(${angle(ROADS.sgHighway[0], ROADS.sgHighway[1])})`}
        >
          S.G. HIGHWAY
        </text>
      </g>
      <text
        x={(sx + px) / 2}
        y={(sy + py) / 2 + font * 1.9}
        fill="#E6CFA8"
        fontSize={font * 0.85}
        letterSpacing={font * 0.25}
        textAnchor="middle"
        transform={`rotate(${angle(ROADS.scienceCity[0], ROADS.scienceCity[1])} ${(sx + px) / 2} ${(sy + py) / 2})`}
      >
        SCIENCE CITY ROAD
      </text>

      {/* Science City node */}
      <circle cx={sx} cy={sy} r={font * 0.45} fill="#0F0F0F" stroke="rgba(255,255,255,0.7)" strokeWidth="1.5" />
      <text x={sx} y={sy - font * 1.2} fill="rgba(255,255,255,0.75)" fontSize={font * 0.85} letterSpacing={font * 0.2} textAnchor="middle">
        SCIENCE CITY
      </text>

      {/* S.G. junction node */}
      <circle cx={jx} cy={jy} r={font * 0.45} fill="#0F0F0F" stroke="rgba(255,255,255,0.7)" strokeWidth="1.5" />
      <text x={jx - font * 0.6} y={jy + font * 1.9} fill="rgba(255,255,255,0.75)" fontSize={font * 0.8} letterSpacing={font * 0.15} textAnchor="end">
        S.G. HIGHWAY JN.
      </text>

      {/* Harmony Harikesh marker */}
      <g data-map-marker>
        <circle className="pulse-ring" cx={px} cy={py} r={font * 1.1} fill="none" stroke="#C09A6B" strokeWidth="1.5" />
        <circle cx={px} cy={py} r={font * 1.15} fill="rgba(192,154,107,0.18)" stroke="#C09A6B" strokeWidth="1" />
        <circle cx={px} cy={py} r={font * 0.45} fill="#E6CFA8" />
      </g>
      <g>
        <rect
          x={px - labelW / 2}
          y={py - font * 4.4}
          width={labelW}
          height={font * 2.2}
          fill="#0F0F0F"
          stroke="#C09A6B"
          strokeWidth="1"
          rx="3"
        />
        <text x={px} y={py - font * 2.95} fill="#fff" fontSize={font} fontWeight="600" letterSpacing={font * 0.18} textAnchor="middle">
          HARMONY HARIKESH
        </text>
        <line x1={px} y1={py - font * 2.2} x2={px} y2={py - font * 1.2} stroke="#C09A6B" strokeWidth="1" />
      </g>

      {/* Scale */}
      <g transform={`translate(${w * 0.04} ${h * 0.93})`} fill="rgba(255,255,255,0.55)" fontSize={font * 0.7}>
        <line x1="0" y1="0" x2={font * 6} y2="0" stroke="rgba(255,255,255,0.55)" strokeWidth="1" />
        <line x1="0" y1="-4" x2="0" y2="4" stroke="rgba(255,255,255,0.55)" />
        <line x1={font * 6} y1="-4" x2={font * 6} y2="4" stroke="rgba(255,255,255,0.55)" />
        <text x={font * 7} y={font * 0.25}>
          SCHEMATIC · NOT TO SCALE
        </text>
      </g>
    </svg>
  );
}

export default function S10_Location() {
  return (
    <section
      id="location"
      data-section="location"
      aria-labelledby="location-heading"
      className="relative bg-atmosphere text-white overflow-hidden"
    >
      <div className="relative section-padding">
        <div className="content-max">
          {/* Section header */}
          <div className="mb-12 md:mb-16 grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
            <div className="lg:col-span-7">
              <span className="eyebrow eyebrow-light mb-4">Fig. 08.3 — Northwest Ahmedabad Arterial Cartography</span>
              <h2 id="location-heading" className="heading-editorial text-white text-4xl md:text-6xl lg:text-7xl">
                The <span className="italic text-[#E6CFA8]">Location</span>
              </h2>
            </div>
            <p className="lg:col-span-5 text-white/70 font-light leading-relaxed">
              On Science City Road in northwest Ahmedabad, with the S.G. Highway and the S.P. Ring Road
              as its transit corridors.
            </p>
          </div>

          {/* Cartographic map */}
          <div className="relative w-full rounded-[var(--radius-lg)] border border-white/10 overflow-hidden bg-[#0A0B0E]">
            <div className="flex items-center justify-between gap-4 px-5 sm:px-8 py-4 border-b border-white/10 text-[10px] sm:text-[11px] font-mono tracking-[0.2em] uppercase">
              <span className="text-[#C09A6B] flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#C09A6B]" aria-hidden="true" />
                Science City Road
              </span>
              <span className="text-white/60">23.0525° N · 72.5134° E</span>
            </div>
            <CartographicMap w={1000} h={520} font={14} className="hidden sm:block w-full h-auto" />
            <CartographicMap w={400} h={520} font={11} className="sm:hidden w-full h-auto" />
            <div className="flex flex-wrap gap-x-8 gap-y-2 px-5 sm:px-8 py-4 border-t border-white/10 bg-white/[0.03] text-[10px] font-mono tracking-[0.18em] uppercase text-white/65">
              <span className="flex items-center gap-2">
                <span className="w-4 h-0.5 bg-[#C09A6B]" aria-hidden="true" /> Primary artery: Science City Road
              </span>
              <span className="flex items-center gap-2">
                <span className="w-4 h-0.5 bg-white/40" aria-hidden="true" /> Transit corridors: S.G. Highway &amp; S.P. Ring Road
              </span>
            </div>
          </div>

          {/* Address + actions */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
            <div className="glass rounded-[var(--radius-md)] p-6 md:col-span-1">
              <p className="text-[10px] tracking-[0.2em] uppercase text-[#C09A6B] mb-3">Address</p>
              <address className="not-italic text-white/85 leading-relaxed">
                {SITE.name}
                <br />
                {CONTACT.address}
              </address>
            </div>
            <a
              href={MAPS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="group glass rounded-[var(--radius-md)] p-6 flex flex-col justify-between gap-6 hover:bg-white/10 transition-colors"
            >
              <span className="text-[10px] tracking-[0.2em] uppercase text-[#C09A6B]">Directions</span>
              <span className="flex items-center justify-between text-white">
                <span className="heading-editorial text-2xl">View on Google Maps</span>
                <svg className="w-5 h-5 transition-transform duration-500 group-hover:translate-x-1 group-hover:-translate-y-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 19.5l15-15m0 0H8.25m11.25 0v11.25" />
                </svg>
              </span>
              <span className="sr-only">(opens in a new tab)</span>
            </a>
            <div className="glass rounded-[var(--radius-md)] p-6 flex flex-col justify-between gap-6">
              <span className="text-[10px] tracking-[0.2em] uppercase text-[#C09A6B]">Site Visits</span>
              <div className="flex flex-wrap gap-3">
                <a href={`tel:${CONTACT.phone}`} className="btn btn-primary !px-5">
                  Call
                </a>
                <ContactTriggerButton
                  action="whatsapp"
                  source="Location Cartography"
                  className="btn btn-glass !px-5"
                >
                  WhatsApp
                </ContactTriggerButton>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
