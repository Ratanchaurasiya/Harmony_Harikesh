import type { Metadata } from 'next';
import PageHero from '@/components/common/PageHero';
import BreadcrumbJsonLd from '@/components/common/BreadcrumbJsonLd';
import InfluencerShowcaseSection from '@/components/campaigns/InfluencerShowcaseSection';
import { MEDIA, ROUTES } from '@/lib/constants';

export const metadata: Metadata = {
  title: 'Brand Campaigns & Official Films',
  description:
    'Watch the official Harmony Harikesh creator campaigns and on-site perspectives featuring RJ Kunal, Nidhi, and Dhruvik Parekh.',
  alternates: { canonical: ROUTES.campaigns },
  openGraph: {
    title: 'Official Brand Campaigns | Harmony Harikesh',
    description:
      'Official creator campaigns and stories featuring RJ Kunal, Nidhi, and Dhruvik Parekh.',
    url: ROUTES.campaigns,
    images: [
      {
        url: MEDIA.architecture.clubhouse,
        alt: 'Harmony Harikesh evening clubhouse and towers illuminated at twilight',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Official Brand Campaigns | Harmony Harikesh',
    description:
      'Official creator campaigns and stories featuring RJ Kunal, Nidhi, and Dhruvik Parekh.',
    images: [MEDIA.architecture.clubhouse],
  },
};

const CAMPAIGN_INDEX = [
  { num: '00', label: 'All Influencers', href: '#influencers-say' },
  { num: '01', label: 'RJ Kunal', href: '#rj-kunal' },
  { num: '02', label: 'Nidhi', href: '#nidhi' },
  { num: '03', label: 'Dhruvik Parekh', href: '#dhruvik' },
];

export default function CampaignsPage() {
  return (
    <>
      <PageHero
        eyebrow="Official Influencer Campaigns"
        title="Stories of an"
        accentWord="Iconic Address."
        description="Explore Harmony Harikesh through intimate on-site perspectives and residence walkthroughs by RJ Kunal, Nidhi, and Dhruvik Parekh."
        imageSrc={MEDIA.architecture.clubhouse}
        imageAlt="Harmony Harikesh evening clubhouse and towers illuminated at twilight"
        breadcrumb="Campaigns"
        metaRight="03 Creator Campaign Films"
        ctaLabel="Book a Private Viewing"
        ctaAction="private_viewing"
        secondaryCtaLabel="Explore Campaigns"
        secondaryCtaHref="#influencers-say"
      />

      {/* Quick Campaign Chapter Bar */}
      <nav
        aria-label="Campaign chapters"
        className="sticky top-[var(--header-h)] z-30 bg-[#FAF7F2]/90 backdrop-blur-md border-b border-[#E0D8CC]"
      >
        <div className="content-max py-3.5 flex items-center gap-3 sm:gap-6 overflow-x-auto no-scrollbar">
          <span className="text-[10px] font-mono tracking-[0.22em] uppercase text-muted shrink-0">
            Chapters:
          </span>
          {CAMPAIGN_INDEX.map((c) => (
            <a
              key={c.href}
              href={c.href}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-[#E0D8CC] hover:border-[#1A1A1A] text-[11px] tracking-[0.14em] uppercase text-[#2C2C2C] transition-colors shrink-0"
            >
              <span className="font-mono text-[10px] text-accent-ink">{c.num}</span>
              <span>{c.label}</span>
            </a>
          ))}
        </div>
      </nav>

      {/* Single Authoritative, Checksum-Deduplicated Influencer Campaign Showcase */}
      <InfluencerShowcaseSection />
      <BreadcrumbJsonLd name="Campaigns" path={ROUTES.campaigns} />
    </>
  );
}
