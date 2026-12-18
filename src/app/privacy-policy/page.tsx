import type { Metadata } from 'next';
import LegalDocumentLayout, { type LegalSection } from '@/components/legal/LegalDocumentLayout';
import { MEDIA, ROUTES, SITE, SITE_URL } from '@/lib/constants';

const LAST_UPDATED = 'December 18, 2026';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description:
    'Read the Privacy Policy for Harmony Harikesh by Advaitya Projects — how we collect, use, store, and protect personal information when you visit our website or submit an enquiry.',
  alternates: { canonical: ROUTES.privacyPolicy },
  openGraph: {
    title: 'Privacy Policy | Harmony Harikesh',
    description:
      'Learn how Harmony Harikesh by Advaitya Projects collects, uses, stores, and safeguards your personal information.',
    url: ROUTES.privacyPolicy,
    images: [{ url: MEDIA.ogImage, width: 1200, height: 630, alt: 'Harmony Harikesh — Privacy Policy' }],
  },
};

const SECTIONS: LegalSection[] = [
  {
    id: 'information-we-collect',
    title: '1. Information We Collect',
    content: (
      <>
        <p>We may collect the following types of information:</p>

        <h3 className="text-base font-medium text-[#17191B] pt-2">A. Personal Information</h3>
        <p>When you submit an enquiry or contact us through our website, we may collect:</p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>Full Name</li>
          <li>Mobile Number</li>
          <li>Email Address</li>
          <li>Location or City</li>
          <li>Any additional information voluntarily provided through enquiry forms.</li>
        </ul>

        <h3 className="text-base font-medium text-[#17191B] pt-2">B. Automatically Collected Information</h3>
        <p>
          When you visit our website, certain technical information may be collected automatically,
          including:
        </p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>IP Address</li>
          <li>Browser Type and Version</li>
          <li>Device Information</li>
          <li>Operating System</li>
          <li>Pages Visited</li>
          <li>Date and Time of Visits</li>
          <li>Website Usage and Interaction Data.</li>
        </ul>

        <h3 className="text-base font-medium text-[#17191B] pt-2">
          C. Cookies and Tracking Technologies
        </h3>
        <p>
          Our website may use cookies and similar technologies to improve website functionality,
          understand visitor behaviors and enhance user experience.
        </p>
        <p>
          You can manage or disable cookies through your browser settings. Some website features
          may not function properly if cookies are disabled.
        </p>
      </>
    ),
  },
  {
    id: 'how-we-use-information',
    title: '2. How We Use Your Information',
    content: (
      <>
        <p>We may use the collected information for the following purposes:</p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>To respond to your property enquiries.</li>
          <li>To provide project details, brochures and other requested information.</li>
          <li>To contact you regarding apartment availability, pricing and project updates.</li>
          <li>To schedule property visits and consultations.</li>
          <li>To improve website performance and user experience.</li>
          <li>To understand visitor interests and website usage.</li>
          <li>To maintain website security and prevent fraudulent activities.</li>
          <li>To comply with applicable legal and regulatory requirements.</li>
        </ul>
      </>
    ),
  },
  {
    id: 'sharing-of-information',
    title: '3. Sharing of Personal Information',
    content: (
      <>
        <p>
          We respect your privacy and do not sell or rent your personal information to third parties.
        </p>
        <p>However, we may share your information in the following circumstances:</p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>
            <strong className="font-medium text-[#17191B]">Authorized Representatives:</strong> With
            our authorized sales representatives or employees to respond to your enquiries.
          </li>
          <li>
            <strong className="font-medium text-[#17191B]">Service Providers:</strong> With trusted
            third-party service providers who assist with website hosting, analytics, communication
            and technical operations.
          </li>
          <li>
            <strong className="font-medium text-[#17191B]">Legal Requirements:</strong> When
            disclosure is required by law, court order or government authorities.
          </li>
          <li>
            <strong className="font-medium text-[#17191B]">Business Protection:</strong> When
            necessary to protect our legal rights, website security or legitimate business interests.
          </li>
        </ul>
        <p>
          Any sharing of personal information will be subject to applicable data protection
          requirements.
        </p>
      </>
    ),
  },
  {
    id: 'data-security',
    title: '4. Data Security',
    content: (
      <>
        <p>
          We implement reasonable technical and organizational security measures to protect your
          personal information against unauthorized access, alteration, disclosure or destruction.
        </p>
        <p>
          However, no method of internet transmission or electronic storage is completely secure.
          Therefore, we cannot guarantee absolute security of information transmitted through the
          internet.
        </p>
      </>
    ),
  },
  {
    id: 'data-retention',
    title: '5. Data Retention',
    content: (
      <>
        <p>
          We retain personal information only for as long as reasonably necessary to fulfil the
          purposes described in this Privacy Policy, respond to enquiries, maintain business records
          and comply with applicable legal obligations.
        </p>
        <p>
          When information is no longer required, we take reasonable steps to delete or anonymize
          it, subject to applicable legal requirements.
        </p>
      </>
    ),
  },
  {
    id: 'third-party-websites',
    title: '6. Third-Party Websites',
    content: (
      <>
        <p>
          Our website may contain links to external websites, including social media platforms, map
          services or other third-party resources.
        </p>
        <p>
          We are not responsible for the privacy policies, security practices or content of these
          external websites.
        </p>
        <p>
          We recommend reviewing their respective privacy policies before sharing personal
          information.
        </p>
      </>
    ),
  },
  {
    id: 'your-privacy-rights',
    title: '7. Your Privacy Rights',
    content: (
      <>
        <p>Subject to applicable laws, you may have the right to:</p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>Request information about the personal data we process.</li>
          <li>Request correction or updating of inaccurate personal information.</li>
          <li>Request deletion of personal information where legally permissible.</li>
          <li>Withdraw consent for activities based on your consent.</li>
          <li>Opt out of promotional communications.</li>
          <li>
            Raise concerns or submit grievances regarding the processing of your personal
            information.
          </li>
        </ul>
        <p>To exercise these rights, please contact us using the details provided below.</p>
      </>
    ),
  },
  {
    id: 'marketing-and-communication',
    title: '8. Marketing and Communication',
    content: (
      <>
        <p>
          If you submit an enquiry through our website, you may receive communications regarding
          your enquiry, project information, property updates and related services.
        </p>
        <p>
          You may opt out of promotional communications at any time by contacting us or using the
          unsubscribe facility where available.
        </p>
        <p>
          Any communication will be conducted in accordance with applicable consent and communication
          requirements.
        </p>
      </>
    ),
  },
  {
    id: 'childrens-privacy',
    title: "9. Children's Privacy",
    content: (
      <>
        <p>
          Our website is intended for general audiences interested in real estate information and is
          not specifically designed for children.
        </p>
        <p>
          We do not knowingly collect personal information from children in violation of applicable
          laws.
        </p>
      </>
    ),
  },
  {
    id: 'changes-to-policy',
    title: '10. Changes to This Privacy Policy',
    content: (
      <>
        <p>
          We may update this Privacy Policy from time to time to reflect changes in our website,
          business practices or applicable legal requirements.
        </p>
        <p>Any changes will be published on this page with an updated revision date.</p>
        <p>We encourage visitors to review this Privacy Policy periodically.</p>
      </>
    ),
  },
  {
    id: 'contact-us',
    title: '11. Contact Us',
    content: (
      <>
        <p>
          If you have any questions, concerns or requests regarding this Privacy Policy or the
          handling of your personal information, please contact us using the official details
          below.
        </p>
        <p>
          We will make reasonable efforts to address your concerns in accordance with applicable
          laws.
        </p>
      </>
    ),
  },
];

export default function PrivacyPolicyPage() {
  return (
    <LegalDocumentLayout
      eyebrow="Legal & Data Governance"
      title="Privacy"
      accentWord="Policy."
      description={`How ${SITE.name} (${SITE.developer}) collects, uses, stores, and safeguards personal information shared through our website and private sales desk.`}
      breadcrumb="Privacy Policy"
      lastUpdated={LAST_UPDATED}
      intro={
        <>
          <p>
            At {SITE.name} ({SITE_URL}), we respect your privacy and are committed to protecting your
            personal information.
          </p>
          <p>
            This Privacy Policy explains how we collect, use, store and protect information when you
            visit our website or submit an enquiry regarding our residential real estate project.
          </p>
          <p>By using our website, you agree to the practices described in this Privacy Policy.</p>
        </>
      }
      sections={SECTIONS}
      closingNote={`Thank you for visiting ${SITE.name}. We value your trust and respect your privacy.`}
      companionLabel="Terms & Conditions"
      companionHref={ROUTES.termsAndConditions}
    />
  );
}
