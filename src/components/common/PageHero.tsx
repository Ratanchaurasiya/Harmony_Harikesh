import Image from 'next/image';
import Link from '@/components/common/AppLink';
import ContactTriggerButton from '@/components/contact/ContactTriggerButton';
import type { ContactAction } from '@/lib/contactForm';

interface PageHeroProps {
  eyebrow: string;
  title: string;
  accentWord?: string;
  description: string;
  imageSrc: string;
  imageAlt: string;
  breadcrumb: string;
  metaRight?: string;
  ctaLabel?: string;
  ctaHref?: string;
  ctaAction?: ContactAction;
  secondaryCtaLabel?: string;
  secondaryCtaHref?: string;
  secondaryCtaAction?: ContactAction;
}

/**
 * Shared architectural masthead for inner pages.
 * Keeps a dark navy backdrop behind the transparent sticky Header,
 * and supports opening the global ContactModal directly from hero CTAs.
 */
export default function PageHero({
  eyebrow,
  title,
  accentWord,
  description,
  imageSrc,
  imageAlt,
  breadcrumb,
  metaRight = 'Science City Road, Ahmedabad',
  ctaLabel,
  ctaHref,
  ctaAction,
  secondaryCtaLabel,
  secondaryCtaHref,
  secondaryCtaAction,
}: PageHeroProps) {
  return (
    <section
      id="top"
      data-section="page-hero"
      className="relative w-full min-h-[62vh] md:min-h-[68vh] flex flex-col justify-end overflow-hidden bg-[#101820] text-white pt-[calc(var(--header-h)+2.5rem)] pb-14 md:pb-20"
    >
      {/* Background architectural visual with subtle scroll parallax hook */}
      <div className="hero-bg-container absolute inset-0 w-full h-full will-change-transform">
        <Image
          src={imageSrc}
          alt={imageAlt}
          fill
          className="object-cover object-center"
          sizes="100vw"
          preload
          fetchPriority="high"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#101820]/75 via-[#101820]/45 to-[#101820]/95"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#101820]/75 via-[#101820]/30 to-transparent"
        />
      </div>

      {/* Subtle architectural framing lines */}
      <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
        <div className="h-full w-full max-w-[1400px] mx-auto px-6 md:px-12 flex justify-between border-x border-white/5">
          <div className="w-px h-full bg-white/5 hidden lg:block" />
          <div className="w-px h-full bg-white/5 hidden lg:block" />
        </div>
      </div>

      <div className="relative z-10 content-max w-full">
        {/* Breadcrumb & metadata strip */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-8 mb-8 border-b border-white/10 text-[10px] sm:text-[11px] font-mono tracking-[0.22em] uppercase text-white/65">
          <nav aria-label="Breadcrumb">
            <ol className="flex items-center gap-2.5">
              <li>
                <Link href="/" className="hover:text-white transition-colors">
                  Home
                </Link>
              </li>
              <li aria-hidden="true" className="text-[#C9A46A]">
                /
              </li>
              <li aria-current="page" className="text-[#C9A46A]">
                {breadcrumb}
              </li>
            </ol>
          </nav>
          <span className="hidden sm:inline">{metaRight}</span>
        </div>

        {/* Masthead content */}
        <div className="max-w-4xl">
          <span className="eyebrow eyebrow-light mb-5">{eyebrow}</span>
          <h1 className="heading-editorial text-4xl sm:text-6xl md:text-7xl text-white font-normal tracking-tight leading-[1.04]">
            {title}{' '}
            {accentWord && <span className="italic font-light text-[#C9A46A]">{accentWord}</span>}
          </h1>
          <p className="mt-6 text-base sm:text-lg md:text-xl text-white/80 font-light max-w-2xl leading-relaxed">
            {description}
          </p>

          {(ctaLabel || secondaryCtaLabel) && (
            <div className="mt-8 flex flex-wrap items-center gap-3 sm:gap-4">
              {ctaLabel && ctaAction && (
                <ContactTriggerButton
                  action={ctaAction}
                  source={`${breadcrumb} Hero`}
                  className="btn btn-primary"
                >
                  {ctaLabel}
                  <ArrowIcon />
                </ContactTriggerButton>
              )}
              {ctaLabel && !ctaAction && ctaHref && (
                <Link href={ctaHref} className="btn btn-primary">
                  {ctaLabel}
                  <ArrowIcon />
                </Link>
              )}
              {secondaryCtaLabel && secondaryCtaAction && (
                <ContactTriggerButton
                  action={secondaryCtaAction}
                  source={`${breadcrumb} Hero`}
                  className="btn btn-glass"
                >
                  {secondaryCtaLabel}
                </ContactTriggerButton>
              )}
              {secondaryCtaLabel && !secondaryCtaAction && secondaryCtaHref && (
                secondaryCtaHref.startsWith('#') || secondaryCtaHref.startsWith('tel:') ? (
                  <a href={secondaryCtaHref} className="btn btn-glass">
                    {secondaryCtaLabel}
                  </a>
                ) : (
                  <Link href={secondaryCtaHref} className="btn btn-glass">
                    {secondaryCtaLabel}
                  </Link>
                )
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function ArrowIcon() {
  return (
    <svg
      className="btn-arrow"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={1.5}
      aria-hidden="true"
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12h15m0 0l-6.75-6.75M19.5 12l-6.75 6.75" />
    </svg>
  );
}
