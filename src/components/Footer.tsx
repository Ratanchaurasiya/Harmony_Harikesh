'use client';

import Image from 'next/image';
import Link from '@/components/common/AppLink';
import { usePathname } from 'next/navigation';
import { useContactModal } from '@/components/contact/ContactModalProvider';
import DeveloperLogo from '@/components/common/DeveloperLogo';
import { CONTACT, MAPS_URL, MEDIA, NAV_ITEMS, ROUTES, SITE } from '@/lib/constants';

export default function Footer() {
  const rawPathname = usePathname();
  const pathname = rawPathname === '/' ? '/' : rawPathname.replace(/\/+$/, '');
  const { openContactModal } = useContactModal();
  const year = new Date().getFullYear();
  const isHome = pathname === ROUTES.home;
  const isEnquire = pathname === ROUTES.enquire;
  const isLocation = pathname === ROUTES.location;

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer
      id="footer"
      data-section="footer"
      className="relative bg-[#101820] text-white/80 overflow-hidden border-t border-[#C9A46A]/20"
    >
      {/* Closing CTA band on inner pages without a bottom enquiry/CTA section */}
      {!isHome && !isEnquire && !isLocation && (
        <div className="relative border-b border-white/10">
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none bg-[radial-gradient(60%_80%_at_50%_0%,rgba(201,164,106,0.18),transparent_70%)]"
          />
          <div className="content-max relative py-16 md:py-24 flex flex-col lg:flex-row lg:items-end justify-between gap-10">
            <div>
              <p className="eyebrow eyebrow-light mb-5">{SITE.status}</p>
              <p className="heading-editorial text-4xl sm:text-5xl md:text-6xl text-white max-w-3xl">
                Experience <span className="italic text-[#C9A46A]">{SITE.name}</span>
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => openContactModal({ action: 'private_viewing', source: 'Footer' })}
                className="btn btn-primary"
              >
                Book a Private Viewing
              </button>
              <a href={`tel:${CONTACT.phone}`} className="btn btn-glass">
                Call {CONTACT.phoneDisplay}
              </a>
            </div>
          </div>
        </div>
      )}

      <div className="content-max py-14 md:py-20">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-12 gap-12 md:gap-8">
          {/* Brand & Connect */}
          <div className="sm:col-span-2 md:col-span-5">
            <Link href={ROUTES.home} className="inline-flex items-center gap-3 mb-6 group">
              <Image
                src={MEDIA.logo}
                alt=""
                width={48}
                height={48}
                className="w-11 h-11 object-contain transition-transform duration-500 group-hover:scale-105"
              />
              <span className="heading-editorial text-2xl text-white">{SITE.name}</span>
            </Link>
            <p className="text-sm text-white/65 leading-relaxed max-w-sm">
              Gujarat&apos;s first iconic project. {SITE.type} with {SITE.features[0]} and {SITE.features[1]} at
              Science City Road, Ahmedabad.
            </p>
            <div className="mt-6">
              <p className="text-[10px] font-mono tracking-[0.22em] uppercase text-[#C9A46A]">
                Developed by {SITE.developer}
              </p>
              <DeveloperLogo className="mt-3 h-5 sm:h-6 w-auto opacity-95" />
            </div>

            {/* Quick Direct Connect / Social Channels */}
            <div className="mt-6 flex items-center gap-2.5" aria-label="Connect with Harmony Harikesh">
              <button
                type="button"
                onClick={() => openContactModal({ action: 'whatsapp', source: 'Footer Icon' })}
                aria-label="WhatsApp Concierge"
                className="w-10 h-10 rounded-full border border-white/15 bg-white/[0.04] hover:border-[#C9A46A] hover:bg-[#C9A46A] text-white/80 hover:text-[#101820] flex items-center justify-center transition-all duration-300 cursor-pointer"
              >
                <Icon d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zM2.25 12.76c0 1.6 1.123 2.994 2.707 3.227 1.087.16 2.185.283 3.293.369V21l4.184-4.183a1.14 1.14 0 01.778-.332 48.294 48.294 0 005.83-.498c1.585-.233 2.708-1.626 2.708-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0012 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018z" inheritColor />
              </button>
              <a
                href={`tel:${CONTACT.phone}`}
                aria-label={`Call ${CONTACT.phoneDisplay}`}
                className="w-10 h-10 rounded-full border border-white/15 bg-white/[0.04] hover:border-[#C9A46A] hover:bg-[#C9A46A] text-white/80 hover:text-[#101820] flex items-center justify-center transition-all duration-300"
              >
                <Icon d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z" inheritColor />
              </a>
              <a
                href={`mailto:${CONTACT.email}`}
                aria-label={`Email ${CONTACT.email}`}
                className="w-10 h-10 rounded-full border border-white/15 bg-white/[0.04] hover:border-[#C9A46A] hover:bg-[#C9A46A] text-white/80 hover:text-[#101820] flex items-center justify-center transition-all duration-300"
              >
                <Icon d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" inheritColor />
              </a>
              <a
                href={MAPS_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Google Maps Location"
                className="w-10 h-10 rounded-full border border-white/15 bg-white/[0.04] hover:border-[#C9A46A] hover:bg-[#C9A46A] text-white/80 hover:text-[#101820] flex items-center justify-center transition-all duration-300"
              >
                <Icon d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" inheritColor />
              </a>
            </div>
          </div>

          {/* Quick Navigation */}
          <nav aria-label="Footer" className="md:col-span-3 md:col-start-7">
            <h2 className="text-[10px] font-medium tracking-[0.22em] uppercase text-white/55 mb-6">Navigation</h2>
            <ul className="flex flex-col gap-3">
              {[...NAV_ITEMS, { label: 'Enquire', href: ROUTES.enquire }].map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="link-underline text-sm text-white/75 hover:text-[#C9A46A]">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Private Sales Desk */}
          <div className="md:col-span-3">
            <h2 className="text-[10px] font-medium tracking-[0.22em] uppercase text-white/55 mb-6">
              Private Sales Desk
            </h2>
            <ul className="flex flex-col gap-4 text-sm">
              <li>
                <a
                  href={MAPS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex gap-3 text-white/75 hover:text-white transition-colors"
                >
                  <Icon d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
                  <span>{CONTACT.address}</span>
                </a>
              </li>
              <li>
                <a
                  href={`tel:${CONTACT.phone}`}
                  className="flex gap-3 text-white/75 hover:text-white transition-colors"
                >
                  <Icon d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z" />
                  <span>{CONTACT.phoneDisplay}</span>
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${CONTACT.email}`}
                  className="flex gap-3 text-white/75 hover:text-white transition-colors break-all"
                >
                  <Icon d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
                  <span>{CONTACT.email}</span>
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => openContactModal({ action: 'whatsapp', source: 'Footer Sales Desk' })}
                  className="flex gap-3 text-white/75 hover:text-white transition-colors cursor-pointer"
                >
                  <Icon d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zM2.25 12.76c0 1.6 1.123 2.994 2.707 3.227 1.087.16 2.185.283 3.293.369V21l4.184-4.183a1.14 1.14 0 01.778-.332 48.294 48.294 0 005.83-.498c1.585-.233 2.708-1.626 2.708-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0012 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018z" />
                  <span>WhatsApp Concierge</span>
                </button>
              </li>
            </ul>

            {/* Gujarat RERA Registration QR */}
            <div className="mt-8 pt-6 border-t border-white/10 flex items-center gap-4">
              <div className="p-1.5 rounded-lg bg-white shrink-0 shadow-sm">
                <Image
                  src={MEDIA.reraQr}
                  alt="Gujarat RERA Registration QR Code for Harmony Harikesh"
                  width={76}
                  height={76}
                  className="w-[72px] h-[72px] object-contain"
                />
              </div>
              <div className="text-xs leading-relaxed">
                <p className="text-[10px] font-mono tracking-[0.2em] uppercase text-[#C9A46A] mb-1">
                  Gujarat RERA
                </p>
                <p className="text-white/75">
                  Scan QR code to verify official Gujarat RERA project registration.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Legal + copyright */}
        <div className="mt-14 pt-8 border-t border-white/10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 text-[11px] tracking-[0.08em] text-white/55">
          <p>
            &copy; {year} {SITE.name}. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <Link href={ROUTES.privacyPolicy} className="link-underline text-white/75 hover:text-[#C9A46A]">
              Privacy Policy
            </Link>
            <Link href={ROUTES.termsAndConditions} className="link-underline text-white/75 hover:text-[#C9A46A]">
              Terms &amp; Conditions
            </Link>
            <button
              type="button"
              onClick={scrollToTop}
              className="link-underline text-white/75 hover:text-[#C9A46A] uppercase tracking-[0.18em] cursor-pointer"
            >
              Back to top ↑
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}

function Icon({ d, inheritColor = false }: { d: string; inheritColor?: boolean }) {
  return (
    <svg
      className={`w-4 h-4 shrink-0 ${inheritColor ? '' : 'mt-0.5 text-[#C9A46A]'}`}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={1.5}
      aria-hidden="true"
    >
      <path strokeLinecap="round" strokeLinejoin="round" d={d} />
    </svg>
  );
}
