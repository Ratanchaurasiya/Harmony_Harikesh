import type { Metadata, Viewport } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import { GoogleTagManager } from "@next/third-parties/google";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import WhatsAppConcierge from "@/components/WhatsAppConcierge";
import PageShell from "@/components/common/PageShell";
import ContentProtection from "@/components/common/ContentProtection";
import { ContactModalProvider } from "@/components/contact/ContactModalProvider";
import { CONTACT, MEDIA, SITE, SITE_URL } from "@/lib/constants";
import { GTM_ID } from "@/lib/gtm";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  style: ["normal", "italic"],
  display: "swap",
});

const TITLE = "Harmony Harikesh — Identity of Science City | 4 BHK Sky Living";
const DESCRIPTION =
  "Gujarat's first iconic project by Advaitya Projects. Ready-to-move 4 BHK Sky Living in three 31-storey towers with a 2 Living Room Concept, suspended skywalk and 360° panoramic views at Science City Road, Ahmedabad.";
const OG_TITLE = "Harmony Harikesh — Science City";
const OG_DESCRIPTION = "Identity of Science City";
const OG_ALT =
  "Harmony Harikesh at Science City — three 31-storey towers linked by a suspended skywalk";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: TITLE,
    template: "%s | Harmony Harikesh",
  },
  description: DESCRIPTION,
  applicationName: SITE.name,
  keywords: [
    "Harmony Harikesh",
    "Advaitya Projects",
    "4 BHK Ahmedabad",
    "Science City Road",
    "luxury apartments Ahmedabad",
    "sky living",
    "ready to move 4 BHK Ahmedabad",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    siteName: SITE.name,
    title: OG_TITLE,
    description: OG_DESCRIPTION,
    locale: "en_IN",
    images: [
      {
        url: MEDIA.ogImage,
        width: 1200,
        height: 630,
        type: "image/jpeg",
        alt: OG_ALT,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: OG_TITLE,
    description: OG_DESCRIPTION,
    images: [MEDIA.ogImage],
  },
  robots: { index: true, follow: true },
  formatDetection: { telephone: true, email: true, address: true },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#FAF7F2",
  colorScheme: "light",
};

/** Structured data so search engines understand the project, developer organization, and website. */
const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: SITE.developer,
      url: SITE_URL,
      logo: `${SITE_URL}${MEDIA.developerLogo}`,
      contactPoint: {
        "@type": "ContactPoint",
        telephone: CONTACT.phone,
        email: CONTACT.email,
        contactType: "sales",
        areaServed: "IN",
        availableLanguage: ["English", "Gujarati", "Hindi"],
      },
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: SITE.name,
      url: SITE_URL,
      publisher: { "@id": `${SITE_URL}/#organization` },
      inLanguage: "en-IN",
    },
    {
      "@type": "ApartmentComplex",
      "@id": `${SITE_URL}/#apartment-complex`,
      name: SITE.name,
      description: DESCRIPTION,
      url: SITE_URL,
      image: `${SITE_URL}${MEDIA.towers.front}`,
      logo: `${SITE_URL}${MEDIA.logo}`,
      telephone: CONTACT.phone,
      email: CONTACT.email,
      address: {
        "@type": "PostalAddress",
        streetAddress: "Science City Road",
        addressLocality: "Ahmedabad",
        addressRegion: "Gujarat",
        addressCountry: "IN",
      },
      numberOfBedrooms: 4,
      brand: { "@id": `${SITE_URL}/#organization` },
    },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en-IN"
      data-scroll-behavior="smooth"
      className={`${inter.variable} ${playfair.variable} h-full antialiased`}
    >
      {GTM_ID ? <GoogleTagManager gtmId={GTM_ID} /> : null}
      <body className="min-h-full flex flex-col bg-background text-foreground">
        {GTM_ID ? (
          <noscript>
            <iframe
              src={`https://www.googletagmanager.com/ns.html?id=${encodeURIComponent(GTM_ID)}`}
              height="0"
              width="0"
              style={{ display: "none", visibility: "hidden" }}
              title="Google Tag Manager"
            />
          </noscript>
        ) : null}
        <ContentProtection />
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <div className="scroll-progress" aria-hidden="true" />
        <ContactModalProvider>
          <Header />
          <PageShell>{children}</PageShell>
          <Footer />
          <WhatsAppConcierge />
        </ContactModalProvider>
        <script
          type="application/ld+json"
          // JSON-LD must be injected as raw JSON; content is static and built from constants.
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
        />
      </body>
    </html>
  );
}
