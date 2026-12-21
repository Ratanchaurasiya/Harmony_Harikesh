import type { Metadata } from 'next';
import PageHero from '@/components/common/PageHero';
import BreadcrumbJsonLd from '@/components/common/BreadcrumbJsonLd';
import EnquirySection from '@/components/EnquirySection';
import { CONTACT, MEDIA, ROUTES } from '@/lib/constants';

export const metadata: Metadata = {
  title: 'Enquire — Book a Private Viewing',
  description:
    'Connect with the Harmony Harikesh private sales desk to book a private viewing, request 4 BHK floor plans, or arrange a site visit at Science City Road, Ahmedabad.',
  alternates: { canonical: ROUTES.enquire },
  openGraph: {
    title: 'Private Sales Desk & Enquiry | Harmony Harikesh',
    description:
      'Schedule a private viewing of Harmony Harikesh 4 BHK Sky Living residences on Science City Road, Ahmedabad.',
    url: ROUTES.enquire,
    images: [{ url: MEDIA.architecture.entrance, alt: 'Harmony Harikesh double-height entrance foyer' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Private Sales Desk & Enquiry | Harmony Harikesh',
    description:
      'Schedule a private viewing of Harmony Harikesh 4 BHK Sky Living residences on Science City Road, Ahmedabad.',
    images: [MEDIA.architecture.entrance],
  },
};

export default async function EnquirePage({
  searchParams,
}: {
  searchParams: Promise<{ inquiry?: string }>;
}) {
  const params = await searchParams;

  return (
    <>
      <PageHero
        eyebrow="Private Sales Desk"
        title="Begin Your"
        accentWord="Journey."
        description="Connect directly with our private sales desk for a curated walkthrough of the ready-to-move 4 BHK Sky Living residences, floor plan dossiers, and personalised guidance."
        imageSrc={MEDIA.architecture.entrance}
        imageAlt="Double-height entrance foyer at Harmony Harikesh"
        breadcrumb="Enquire"
        metaRight={`Call ${CONTACT.phoneDisplay}`}
      />

      <EnquirySection initialInquiryType={params.inquiry} />
      <BreadcrumbJsonLd name="Enquire" path={ROUTES.enquire} />
    </>
  );
}
