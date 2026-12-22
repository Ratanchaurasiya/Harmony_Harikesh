import type { Metadata } from 'next';
import Link from '@/components/common/AppLink';
import PageHero from '@/components/common/PageHero';
import { CONTACT, MAPS_URL, MEDIA, ROUTES, SITE, SITE_URL } from '@/lib/constants';

export const metadata: Metadata = {
  title: 'HTML Sitemap — Complete Website Directory',
  description:
    'Explore the complete directory of Harmony Harikesh pages — 4 BHK Sky Living residences, architectural vision, suspended skywalk, visual gallery, brand campaigns, location, and private sales desk.',
  alternates: { canonical: ROUTES.siteMap },
  openGraph: {
    title: 'HTML Sitemap | Harmony Harikesh',
    description:
      'Complete website directory for Harmony Harikesh by Advaitya Projects at Science City Road, Ahmedabad.',
    url: ROUTES.siteMap,
    images: [{ url: MEDIA.ogImage, width: 1200, height: 630, alt: 'Harmony Harikesh — HTML Sitemap' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'HTML Sitemap | Harmony Harikesh',
    description:
      'Complete website directory for Harmony Harikesh by Advaitya Projects at Science City Road, Ahmedabad.',
    images: [MEDIA.ogImage],
  },
};

const SITEMAP_CATEGORIES = [
  {
    category: 'Primary & Architecture',
    description: 'Explore the flagship landmark, 31-storey towers, and elevated skywalk.',
    links: [
      { label: 'Harmony Harikesh — Home', href: ROUTES.home, note: 'Cinematic overview & project highlights' },
      { label: 'Architectural Vision', href: ROUTES.architecture, note: 'Design philosophy & spatial volume' },
      { label: 'The Suspended Skywalk', href: ROUTES.skywalk, note: 'Level 15 mid-air skywalk & sky deck' },
      { label: 'Official Project Brochure', href: '/#brochure', note: 'Request or view the architectural dossier' },
    ],
  },
  {
    category: 'Residences, Media & Location',
    description: 'Configurations, visual archives, creator films, and Science City Road connectivity.',
    links: [
      { label: '4 BHK Sky Living Residences', href: ROUTES.residences, note: '2 Living Room Concept & amenities' },
      { label: 'Visual Gallery — Architecture & Interiors', href: ROUTES.gallery, note: 'Curated photography archive' },
      { label: 'Brand Campaigns & Official Films', href: ROUTES.campaigns, note: 'Creator walkthroughs & stories' },
      { label: 'Location — Science City Road, Ahmedabad', href: ROUTES.location, note: 'Connectivity & map directions' },
    ],
  },
  {
    category: 'Private Sales Desk & Legal',
    description: 'Direct enquiries, compliance policies, and technical sitemap.',
    links: [
      { label: 'Enquire & Book a Private Viewing', href: ROUTES.enquire, note: 'Schedule a walkthrough or site visit' },
      { label: 'Privacy Policy', href: ROUTES.privacyPolicy, note: 'Data collection & visitor privacy' },
      { label: 'Terms & Conditions', href: ROUTES.termsAndConditions, note: 'Website terms of use' },
      { label: 'HTML Sitemap', href: ROUTES.siteMap, note: 'Complete site directory' },
    ],
  },
] as const;

const breadcrumbJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
    { '@type': 'ListItem', position: 2, name: 'HTML Sitemap', item: `${SITE_URL}${ROUTES.siteMap}` },
  ],
};

export default function HtmlSitemapPage() {
  return (
    <>
      <PageHero
        eyebrow="Website Directory"
        title="HTML"
        accentWord="Sitemap."
        description="Navigate every chapter, residence specification, media archive, and private sales resource of Harmony Harikesh."
        imageSrc={MEDIA.towers.front}
        imageAlt="Harmony Harikesh three 31-storey towers at Science City Road, Ahmedabad"
        breadcrumb="HTML Sitemap"
        metaRight={SITE.developer}
        ctaLabel="Book a Private Viewing"
        ctaAction="private_viewing"
        secondaryCtaLabel="Back to Home"
        secondaryCtaHref={ROUTES.home}
      />

      <section aria-labelledby="sitemap-directory-heading" className="section-padding bg-[#FAF7F2] text-[#17191B]">
        <div className="content-max">
          <div className="max-w-2xl mb-12">
            <span className="eyebrow mb-4">Structured Navigation</span>
            <h2 id="sitemap-directory-heading" className="heading-editorial text-3xl sm:text-5xl text-[#17191B]">
              All Pages &amp; <span className="italic text-[#9F7B43]">Resources</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {SITEMAP_CATEGORIES.map((group) => (
              <div
                key={group.category}
                className="rounded-[var(--radius-lg)] bg-white border border-[#E0D8CC] p-7 sm:p-8 shadow-sm flex flex-col justify-between"
              >
                <div>
                  <h3 className="heading-editorial text-2xl text-[#17191B] mb-2">{group.category}</h3>
                  <p className="text-sm text-muted leading-relaxed mb-6 pb-5 border-b border-[#EFE9DF]">
                    {group.description}
                  </p>
                  <ul className="space-y-4">
                    {group.links.map((item) => (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          className="group block"
                        >
                          <span className="link-underline text-sm font-medium text-[#17191B] group-hover:text-[#9F7B43] transition-colors">
                            {item.label}
                          </span>
                          <span className="block text-xs text-muted mt-0.5">{item.note}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-12 rounded-[var(--radius-lg)] bg-[#101820] text-white p-7 sm:p-9 border border-[#C9A46A]/30 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <p className="text-[10px] font-mono tracking-[0.22em] uppercase text-[#C9A46A] mb-2">
                Direct Channels
              </p>
              <p className="text-sm sm:text-base text-white/80">
                {CONTACT.address} ·{' '}
                <a href={`tel:${CONTACT.phone}`} className="text-[#C9A46A] hover:underline">
                  {CONTACT.phoneDisplay}
                </a>{' '}
                ·{' '}
                <a href={`mailto:${CONTACT.email}`} className="text-[#C9A46A] hover:underline">
                  {CONTACT.email}
                </a>
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <a
                href={MAPS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-glass"
              >
                Google Maps ↗
              </a>
              <a href="/sitemap.xml" className="btn btn-primary">
                XML Sitemap
              </a>
            </div>
          </div>
        </div>
      </section>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd).replace(/</g, '\\u003c') }}
      />
    </>
  );
}
