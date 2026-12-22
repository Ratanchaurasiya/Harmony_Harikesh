import type { Metadata } from 'next';
import Link from '@/components/common/AppLink';
import LegalDocumentLayout, { type LegalSection } from '@/components/legal/LegalDocumentLayout';
import BreadcrumbJsonLd from '@/components/common/BreadcrumbJsonLd';
import { CONTACT, MEDIA, ROUTES, SITE, SITE_URL } from '@/lib/constants';

const LAST_UPDATED = 'December 18, 2026';

export const metadata: Metadata = {
  title: 'Terms & Conditions',
  description:
    'Read the Terms & Conditions governing your access to and use of the Harmony Harikesh website by Advaitya Projects at Science City Road, Ahmedabad.',
  alternates: { canonical: ROUTES.termsAndConditions },
  openGraph: {
    title: 'Terms & Conditions | Harmony Harikesh',
    description:
      'Terms & Conditions for accessing and using the Harmony Harikesh website by Advaitya Projects.',
    url: ROUTES.termsAndConditions,
    images: [
      { url: MEDIA.ogImage, width: 1200, height: 630, alt: 'Harmony Harikesh — Terms & Conditions' },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Terms & Conditions | Harmony Harikesh',
    description:
      'Terms & Conditions for accessing and using the Harmony Harikesh website by Advaitya Projects.',
    images: [MEDIA.ogImage],
  },
};

const SECTIONS: LegalSection[] = [
  {
    id: 'about-us',
    title: '1. About Us',
    content: (
      <>
        <p>
          {SITE.name} is a residential real estate project promoted by {SITE.developer}, located at{' '}
          {CONTACT.address}.
        </p>
        <p>
          The website provides information about the project, including residential apartments,
          amenities, location, specifications, brochures and enquiry facilities.
        </p>
      </>
    ),
  },
  {
    id: 'acceptance-of-terms',
    title: '2. Acceptance of Terms',
    content: (
      <p>
        By accessing this website, you acknowledge that you have read, understood and agreed to
        these Terms &amp; Conditions. If you do not agree with these terms, please discontinue using
        this website.
      </p>
    ),
  },
  {
    id: 'website-information-and-accuracy',
    title: '3. Website Information and Accuracy',
    content: (
      <>
        <p>
          We make reasonable efforts to ensure that the information displayed on this website is
          accurate and up to date. However:
        </p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>
            Project details, specifications, layouts, amenities and images are provided for general
            informational purposes.
          </li>
          <li>
            Images, illustrations and visual representations may be artistic impressions and may
            differ from the actual project.
          </li>
          <li>
            Prices, availability, specifications and other project details may change without prior
            notice, subject to applicable laws.
          </li>
          <li>
            Visitors are advised to independently verify all relevant information before making any
            property-related decision.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: 'property-enquiries',
    title: '4. Property Enquiries',
    content: (
      <>
        <p>
          Users may submit enquiries through the website by providing their name, phone number,
          email address or other requested information.
        </p>
        <p>
          By submitting an enquiry, you agree that our representatives may contact you through phone
          calls, SMS, WhatsApp or email regarding the project, subject to applicable laws and your
          communication preferences.
        </p>
        <p>
          Submitting an enquiry does not constitute a booking, purchase agreement or confirmation of
          property availability.
        </p>
      </>
    ),
  },
  {
    id: 'intellectual-property-rights',
    title: '5. Intellectual Property Rights',
    content: (
      <>
        <p>
          All website content, including text, images, graphics, logos, designs, brochures and other
          materials, is protected by applicable intellectual property laws.
        </p>
        <p>
          Users may not reproduce, distribute, modify, publish or commercially exploit any website
          content without prior written permission from the rightful owner.
        </p>
      </>
    ),
  },
  {
    id: 'user-responsibilities',
    title: '6. User Responsibilities',
    content: (
      <>
        <p>By using this website, you agree:</p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>To provide accurate and genuine information when submitting enquiries.</li>
          <li>Not to use the website for unlawful or fraudulent purposes.</li>
          <li>Not to attempt unauthorized access to the website or its servers.</li>
          <li>Not to upload or transmit malicious software or harmful content.</li>
          <li>Not interfering with the website&apos;s functionality or security.</li>
        </ul>
      </>
    ),
  },
  {
    id: 'third-party-links',
    title: '7. Third-Party Links',
    content: (
      <>
        <p>
          This website may contain links to third-party websites or services for additional
          information or convenience.
        </p>
        <p>
          We do not control or take responsibility for the content, privacy practices, accuracy or
          services offered by these external websites.
        </p>
        <p>Users accessing third-party websites do so at their own discretion.</p>
      </>
    ),
  },
  {
    id: 'limitation-of-liability',
    title: '8. Limitation of Liability',
    content: (
      <>
        <p>To the maximum extent permitted by applicable law, we shall not be liable for:</p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>Any temporary interruption or unavailability of the website.</li>
          <li>Any inaccuracies or omissions in general website information.</li>
          <li>Any loss arising from reliance on information published on the website.</li>
          <li>Any issues arising from third-party websites or services.</li>
        </ul>
        <p>
          Nothing in these terms excludes liability that cannot legally be excluded under applicable
          law.
        </p>
      </>
    ),
  },
  {
    id: 'privacy',
    title: '9. Privacy',
    content: (
      <p>
        Your use of this website is also governed by our{' '}
        <Link
          href={ROUTES.privacyPolicy}
          className="text-accent-ink underline underline-offset-4 hover:text-[#17191B] transition-colors"
        >
          Privacy Policy
        </Link>
        , which explains how we collect, use, store and protect your personal information.
      </p>
    ),
  },
  {
    id: 'changes-to-terms',
    title: '10. Changes to Terms',
    content: (
      <>
        <p>
          We reserve the right to update or modify these Terms &amp; Conditions at any time. Updated
          terms will be published on this page with a revised date.
        </p>
        <p>Users are encouraged to review this page periodically.</p>
      </>
    ),
  },
  {
    id: 'governing-law-and-jurisdiction',
    title: '11. Governing Law and Jurisdiction',
    content: (
      <>
        <p>These Terms &amp; Conditions shall be governed by the laws of India.</p>
        <p>
          Any disputes arising from the use of this website shall be subject to the jurisdiction of
          the competent courts in Ahmedabad, Gujarat, subject to applicable law.
        </p>
      </>
    ),
  },
  {
    id: 'contact-us',
    title: '12. Contact Us',
    content: (
      <p>
        For questions or concerns regarding these Terms &amp; Conditions, please contact us using
        the official project details below.
      </p>
    ),
  },
];

export default function TermsAndConditionsPage() {
  return (
    <>
      <LegalDocumentLayout
        eyebrow="Legal & Website Governance"
      title="Terms &"
      accentWord="Conditions."
      description={`Terms and conditions governing access to and use of the ${SITE.name} website by ${SITE.developer}.`}
      breadcrumb="Terms & Conditions"
      lastUpdated={LAST_UPDATED}
      intro={
        <p>
          Welcome to {SITE.name} ({SITE_URL}). These Terms &amp; Conditions govern your access to
          and use of this website. By accessing or using this website, you agree to comply with
          these terms.
        </p>
      }
      sections={SECTIONS}
      closingNote="By continuing to use this website, you acknowledge that you have read and agreed to these Terms & Conditions."
      companionLabel="Privacy Policy"
      companionHref={ROUTES.privacyPolicy}
    />
      <BreadcrumbJsonLd name="Terms & Conditions" path={ROUTES.termsAndConditions} />
    </>
  );
}
