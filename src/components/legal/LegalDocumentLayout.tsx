import type { ReactNode } from 'react';
import Link from '@/components/common/AppLink';
import PageHero from '@/components/common/PageHero';
import { CONTACT, MEDIA, ROUTES, SITE } from '@/lib/constants';

export interface LegalSection {
  id: string;
  title: string;
  content: ReactNode;
}

interface LegalDocumentLayoutProps {
  eyebrow: string;
  title: string;
  accentWord: string;
  description: string;
  breadcrumb: string;
  lastUpdated: string;
  intro: ReactNode;
  sections: LegalSection[];
  closingNote: string;
  companionLabel: string;
  companionHref: string;
}

/**
 * Shared editorial layout for Harmony Harikesh legal pages
 * (/privacy-policy and /terms-and-conditions).
 */
export default function LegalDocumentLayout({
  eyebrow,
  title,
  accentWord,
  description,
  breadcrumb,
  lastUpdated,
  intro,
  sections,
  closingNote,
  companionLabel,
  companionHref,
}: LegalDocumentLayoutProps) {
  return (
    <>
      <PageHero
        eyebrow={eyebrow}
        title={title}
        accentWord={accentWord}
        description={description}
        imageSrc={MEDIA.architecture.entrance}
        imageAlt="Double-height entrance foyer at Harmony Harikesh"
        breadcrumb={breadcrumb}
        metaRight={`Last Updated: ${lastUpdated}`}
        secondaryCtaLabel={companionLabel}
        secondaryCtaHref={companionHref}
      />

      <section className="section-padding bg-[#FAF7F2] text-[#17191B]">
        <div className="content-max grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Quick-jump Contents Sidebar */}
          <aside className="hidden lg:block lg:col-span-4 sticky top-[calc(var(--header-h)+2rem)]">
            <div className="rounded-[var(--radius-md)] bg-white border border-[#E0D8CC] p-6 shadow-[var(--shadow-soft)]">
              <p className="text-[10px] font-mono tracking-[0.22em] uppercase text-accent-ink mb-4">
                Document Contents
              </p>
              <nav aria-label={`${breadcrumb} sections`}>
                <ol className="space-y-2.5 text-sm">
                  {sections.map((section) => (
                    <li key={section.id}>
                      <a
                        href={`#${section.id}`}
                        className="text-muted hover:text-[#17191B] transition-colors leading-snug block py-0.5"
                      >
                        {section.title}
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>
              <div className="mt-6 pt-5 border-t border-[#E0D8CC] flex flex-col gap-2 text-xs">
                <Link
                  href={companionHref}
                  className="text-accent-ink hover:text-[#17191B] font-medium transition-colors"
                >
                  Read {companionLabel} →
                </Link>
                <Link
                  href={ROUTES.enquire}
                  className="text-muted hover:text-[#17191B] transition-colors"
                >
                  Contact Private Sales Desk →
                </Link>
              </div>
            </div>
          </aside>

          {/* Main Legal Document Body */}
          <article className="lg:col-span-8 rounded-[var(--radius-lg)] bg-white border border-[#E0D8CC] p-7 sm:p-10 md:p-12 shadow-[var(--shadow-soft)] space-y-8">
            <div className="pb-6 border-b border-[#E0D8CC] space-y-4">
              <p className="text-[11px] font-mono tracking-[0.2em] uppercase text-accent-ink">
                Last Updated: {lastUpdated}
              </p>
              <div className="text-sm sm:text-base text-muted font-light leading-relaxed space-y-3">
                {intro}
              </div>
            </div>

            <div className="space-y-8">
              {sections.map((section) => (
                <section
                  key={section.id}
                  id={section.id}
                  aria-labelledby={`${section.id}-heading`}
                  className="scroll-mt-[calc(var(--header-h)+1.5rem)] space-y-3"
                >
                  <h2
                    id={`${section.id}-heading`}
                    className="heading-editorial text-2xl sm:text-3xl text-[#17191B]"
                  >
                    {section.title}
                  </h2>
                  <div className="text-sm sm:text-[15px] text-muted font-light leading-relaxed space-y-3">
                    {section.content}
                  </div>
                </section>
              ))}
            </div>

            {/* Standard Contact Summary Card */}
            <div className="rounded-[var(--radius-md)] bg-[#101820] text-white p-6 sm:p-8 border border-[#C9A46A]/30 space-y-3">
              <p className="text-[10px] font-mono tracking-[0.22em] uppercase text-[#C9A46A]">
                Official Project Contact Details
              </p>
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm pt-1">
                <div>
                  <dt className="text-[10px] font-mono uppercase tracking-[0.18em] text-white/55">Project</dt>
                  <dd className="text-white mt-0.5">{SITE.name}</dd>
                </div>
                <div>
                  <dt className="text-[10px] font-mono uppercase tracking-[0.18em] text-white/55">Developer</dt>
                  <dd className="text-white mt-0.5">{SITE.developer}</dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-[10px] font-mono uppercase tracking-[0.18em] text-white/55">Location</dt>
                  <dd className="text-white/85 mt-0.5">{CONTACT.address}</dd>
                </div>
                <div>
                  <dt className="text-[10px] font-mono uppercase tracking-[0.18em] text-white/55">Email</dt>
                  <dd className="mt-0.5">
                    <a href={`mailto:${CONTACT.email}`} className="text-[#C9A46A] hover:text-white transition-colors">
                      {CONTACT.email}
                    </a>
                  </dd>
                </div>
                <div>
                  <dt className="text-[10px] font-mono uppercase tracking-[0.18em] text-white/55">Phone</dt>
                  <dd className="mt-0.5">
                    <a href={`tel:${CONTACT.phone}`} className="text-[#C9A46A] hover:text-white transition-colors">
                      {CONTACT.phoneDisplay}
                    </a>
                  </dd>
                </div>
              </dl>
            </div>

            <p className="pt-4 border-t border-[#E0D8CC] text-sm font-medium text-[#17191B]">
              {closingNote}
            </p>
          </article>
        </div>
      </section>
    </>
  );
}
