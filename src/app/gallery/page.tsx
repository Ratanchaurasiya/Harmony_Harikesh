import type { Metadata } from 'next';
import Link from '@/components/common/AppLink';
import PageHero from '@/components/common/PageHero';
import BreadcrumbJsonLd from '@/components/common/BreadcrumbJsonLd';
import S14_Gallery from '@/components/sections/S14_Gallery';
import { MEDIA, ROUTES } from '@/lib/constants';

export const metadata: Metadata = {
  title: 'Gallery — Architecture, Interiors & Amenities',
  description:
    'Browse the visual archive of Harmony Harikesh: architectural photography of the three 31-storey towers, 4 BHK interior suites, and sky deck amenities.',
  alternates: { canonical: ROUTES.gallery },
  openGraph: {
    title: 'Visual Gallery | Harmony Harikesh',
    description:
      'Architectural photography, interior suites, and podium amenities of Harmony Harikesh.',
    url: ROUTES.gallery,
    images: [{ url: MEDIA.architecture.skyDeck, alt: 'Aerial sky deck view at Harmony Harikesh' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Visual Gallery | Harmony Harikesh',
    description:
      'Architectural photography, interior suites, and podium amenities of Harmony Harikesh.',
    images: [MEDIA.architecture.skyDeck],
  },
};

export default function GalleryPage() {
  return (
    <>
      <PageHero
        eyebrow="Curated Visual Archive"
        title="Inside"
        accentWord="Harmony Harikesh."
        description="A curated portfolio of exterior elevations, sunlit 4 BHK Sky Living interiors, and elevated podium sanctuaries at Science City Road, Ahmedabad."
        imageSrc={MEDIA.architecture.skyDeck}
        imageAlt="Aerial view of the Harmony Harikesh sky deck and podium amenities"
        breadcrumb="Gallery"
        metaRight="Architecture · Interiors · Amenities"
        ctaLabel="Book a Private Viewing"
        ctaAction="private_viewing"
        secondaryCtaLabel="Explore 4 BHK Residences"
        secondaryCtaHref={ROUTES.residences}
      />

      {/* Filterable Architectural, Interior & Amenity Photography Archive with Accessible Lightbox */}
      <S14_Gallery />

      {/* Quiet Architectural Navigation Strip */}
      <section aria-label="Explore next" className="py-14 bg-[#101820] text-white border-t border-white/10">
        <div className="content-max flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <p className="text-[10px] font-mono tracking-[0.22em] uppercase text-[#C9A46A] mb-1.5">
              Continue Exploring
            </p>
            <p className="heading-editorial text-2xl sm:text-3xl text-white">
              Discover the 4 BHK Residences &amp; Science City Road Location
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href={ROUTES.residences} className="btn btn-primary">
              View Residences
            </Link>
            <Link href={ROUTES.location} className="btn btn-glass">
              View Location
            </Link>
          </div>
        </div>
      </section>
      <BreadcrumbJsonLd name="Gallery" path={ROUTES.gallery} />
    </>
  );
}
