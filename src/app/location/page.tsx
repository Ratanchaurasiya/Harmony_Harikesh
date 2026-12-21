import type { Metadata } from 'next';
import PageHero from '@/components/common/PageHero';
import BreadcrumbJsonLd from '@/components/common/BreadcrumbJsonLd';
import S10_Location from '@/components/sections/S10_Location';
import LocationExplorer from '@/components/location/LocationExplorer';
import EnquirySection from '@/components/EnquirySection';
import ContactTriggerButton from '@/components/contact/ContactTriggerButton';
import { CONTACT, MAPS_URL, MEDIA, ROUTES, SITE } from '@/lib/constants';

export const metadata: Metadata = {
  title: 'Location — Science City Road, Ahmedabad',
  description:
    'Harmony Harikesh is located on Science City Road in northwest Ahmedabad, seamlessly connected via S.G. Highway and S.P. Ring Road. Explore our cartographic overview, connectivity, and Google Maps directions.',
  alternates: { canonical: ROUTES.location },
  openGraph: {
    title: 'Location — Science City Road, Ahmedabad | Harmony Harikesh',
    description:
      'Located on Science City Road in northwest Ahmedabad with S.G. Highway and S.P. Ring Road connectivity.',
    url: ROUTES.location,
    images: [{ url: MEDIA.towers.skyline, alt: 'Harmony Harikesh skyline on Science City Road, Ahmedabad' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Location — Science City Road, Ahmedabad | Harmony Harikesh',
    description:
      'Located on Science City Road in northwest Ahmedabad with S.G. Highway and S.P. Ring Road connectivity.',
    images: [MEDIA.towers.skyline],
  },
};

export default function LocationPage() {
  return (
    <>
      <PageHero
        eyebrow="Northwest Ahmedabad"
        title="Identity of"
        accentWord="Science City."
        description="Commanding a distinguished address on Science City Road, Ahmedabad — bridged by the S.G. Highway and S.P. Ring Road arterial corridors."
        imageSrc={MEDIA.towers.skyline}
        imageAlt="Harmony Harikesh on the Science City Road skyline in Ahmedabad"
        breadcrumb="Location"
        metaRight="23.0525° N · 72.5134° E"
        ctaLabel="Schedule a Site Visit"
        ctaAction="site_visit"
        secondaryCtaLabel={`Call ${CONTACT.phoneDisplay}`}
        secondaryCtaHref={`tel:${CONTACT.phone}`}
      />

      {/* Arterial Cartography, Coordinates & Quick Actions */}
      <S10_Location />

      {/* Interactive Neighbourhood Advantages & Embedded Google Maps */}
      <LocationExplorer />

      {/* Direct Directions Note */}
      <section aria-label="Address summary" className="py-10 bg-[#F7F4EE] border-t border-[#DDD5C7]">
        <div className="content-max flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-sm text-muted">
          <p>
            <strong className="font-medium text-[#17191B]">Site Address:</strong> {CONTACT.address}
          </p>
          <a
            href={MAPS_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="link-underline text-accent-ink font-medium text-xs uppercase tracking-[0.18em]"
          >
            Get Turn-by-Turn Directions →
          </a>
        </div>
      </section>

      {/* Bottom Contact & Quick Action Bar + Full Contact Enquiry Section */}
      <div id="location-contact" className="bg-[#F7F4EE] border-t border-[#DDD5C7]">
        <div className="content-max pt-16 sm:pt-20">
          <div className="rounded-[var(--radius-lg)] bg-[#101820] text-white p-7 sm:p-10 border border-[#C9A46A]/30 shadow-[var(--shadow-soft)] flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="space-y-2">
              <span className="eyebrow eyebrow-light">Visit Harmony Harikesh · {SITE.status}</span>
              <h2 className="heading-editorial text-3xl sm:text-4xl text-white">
                {SITE.name} <span className="italic text-[#C9A46A]">Sales Desk</span>
              </h2>
              <p className="text-sm text-white/70 font-light">
                {SITE.developer} · {CONTACT.address} · Official Mobile:{' '}
                <a href={`tel:${CONTACT.phone}`} className="text-[#C9A46A] hover:text-white font-medium">
                  {CONTACT.phoneDisplay}
                </a>
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <a href={`tel:${CONTACT.phone}`} className="btn btn-primary">
                Call Now
              </a>
              <ContactTriggerButton
                action="whatsapp"
                source="Location Contact Bar"
                className="btn btn-whatsapp"
              >
                WhatsApp
              </ContactTriggerButton>
              <ContactTriggerButton
                action="private_viewing"
                source="Location Contact Bar"
                className="btn btn-glass"
              >
                Book a Private Viewing
              </ContactTriggerButton>
            </div>
          </div>
        </div>

        <EnquirySection action="site_visit" source="Location Page Form" />
      </div>
      <BreadcrumbJsonLd name="Location" path={ROUTES.location} />
    </>
  );
}
