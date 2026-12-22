import type { Metadata } from 'next';
import Link from '@/components/common/AppLink';
import { CONTACT, ROUTES, SITE } from '@/lib/constants';

export const metadata: Metadata = {
  title: 'Page Not Found (404)',
  description: `The page you requested could not be found on ${SITE.name}. Return to the homepage or browse our 4 BHK Sky Living residences, gallery, location, and sitemap.`,
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <section
      aria-labelledby="not-found-heading"
      className="relative min-h-[78vh] flex items-center bg-[#101820] text-white pt-[calc(var(--header-h)+3rem)] pb-20 overflow-hidden"
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none bg-[radial-gradient(55%_60%_at_50%_20%,rgba(201,164,106,0.16),transparent_70%)]"
      />
      <div className="content-max relative z-10 max-w-3xl">
        <p className="text-[11px] font-mono tracking-[0.24em] uppercase text-[#C9A46A] mb-4">
          Error 404 · Page Not Found
        </p>
        <h1
          id="not-found-heading"
          className="heading-editorial text-4xl sm:text-6xl text-white font-normal leading-[1.06]"
        >
          This address does not <span className="italic font-light text-[#C9A46A]">exist.</span>
        </h1>
        <p className="mt-5 text-base sm:text-lg text-white/75 font-light leading-relaxed max-w-xl">
          The page you are looking for may have been moved or is no longer available. Explore{' '}
          {SITE.name} using the verified links below.
        </p>

        <div className="mt-9 flex flex-wrap gap-3.5">
          <Link href={ROUTES.home} className="btn btn-primary">
            Return to Home
          </Link>
          <Link href={ROUTES.residences} className="btn btn-glass">
            Explore 4 BHK Residences
          </Link>
          <Link href={ROUTES.siteMap} className="btn btn-glass">
            View HTML Sitemap
          </Link>
        </div>

        <nav aria-label="Helpful links" className="mt-12 pt-8 border-t border-white/10">
          <ul className="flex flex-wrap gap-x-8 gap-y-3 text-sm text-white/70">
            <li>
              <Link href={ROUTES.gallery} className="link-underline hover:text-[#C9A46A]">
                Gallery
              </Link>
            </li>
            <li>
              <Link href={ROUTES.campaigns} className="link-underline hover:text-[#C9A46A]">
                Campaigns
              </Link>
            </li>
            <li>
              <Link href={ROUTES.location} className="link-underline hover:text-[#C9A46A]">
                Location
              </Link>
            </li>
            <li>
              <Link href={ROUTES.enquire} className="link-underline hover:text-[#C9A46A]">
                Enquire
              </Link>
            </li>
            <li>
              <a href={`tel:${CONTACT.phone}`} className="link-underline hover:text-[#C9A46A]">
                Call {CONTACT.phoneDisplay}
              </a>
            </li>
          </ul>
        </nav>
      </div>
    </section>
  );
}
