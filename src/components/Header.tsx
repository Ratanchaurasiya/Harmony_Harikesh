'use client';

import { useCallback, useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useContactModal } from '@/components/contact/ContactModalProvider';
import DeveloperLogo from '@/components/common/DeveloperLogo';
import { CONTACT, MEDIA, NAV_ITEMS, ROUTES, SITE } from '@/lib/constants';

/**
 * Seamless luxury global site header across all pages.
 * - At top of page: transparent dark navy gradient glass over the cinematic video / page masthead.
 * - After scrolling: transitions smoothly to solid translucent Deep Navy (#101820) with backdrop blur.
 * - Consistent white navigation typography, champagne-gold (#C9A46A) hover/active states,
 *   and champagne-gold Enquire CTA with dark navy ink.
 */
export default function Header() {
  const pathname = usePathname();
  const { openContactModal } = useContactModal();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const closeMenu = useCallback(() => setMenuOpen(false), []);

  /* Detect scroll state for smooth transparent → solid dark navy transition */
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 32);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  /* Mobile menu: Esc to close + lock body scroll while open */
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  /* Close mobile drawer if viewport expands to desktop */
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const onChange = () => mq.matches && setMenuOpen(false);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const isSolid = scrolled || menuOpen;
  const isEnquireActive = pathname === ROUTES.enquire;

  return (
    <header
      id="site-header"
      data-component="header"
      data-header-state={isSolid ? 'scrolled' : 'top'}
      className="fixed top-0 left-0 right-0 z-[100] header-visible"
    >
      {/* Seamless backdrop: transparent dark glass at top → solid dark navy glass on scroll */}
      <div
        aria-hidden="true"
        className={`absolute inset-0 transition-all duration-500 ease-[var(--ease-out)] ${
          isSolid
            ? 'bg-[#101820]/94 backdrop-blur-xl backdrop-saturate-150 border-b border-[#C9A46A]/20 shadow-[0_10px_34px_-12px_rgba(0,0,0,0.65)]'
            : 'bg-gradient-to-b from-[#101820]/82 via-[#101820]/45 to-transparent backdrop-blur-[4px] border-b border-white/[0.06]'
        }`}
      />

      <div className="relative content-max flex items-center justify-between h-[var(--header-h)]">
        {/* Brand Logo */}
        <Link
          href={ROUTES.home}
          onClick={closeMenu}
          className="flex items-center gap-3 shrink-0 py-2 group"
          aria-label={`${SITE.name} — Home`}
        >
          <span className="relative h-9 w-9 md:h-11 md:w-11 flex items-center justify-center">
            <Image
              src={MEDIA.logo}
              alt=""
              width={44}
              height={44}
              className="h-9 w-9 md:h-11 md:w-11 object-contain transition-transform duration-500 group-hover:scale-105"
              preload
            />
          </span>
          <span className="flex flex-col leading-tight">
            <span className="text-xs md:text-sm font-medium tracking-[0.22em] uppercase text-white transition-colors duration-300 group-hover:text-[#F7F4EE]">
              Harmony
            </span>
            <span className="text-[10px] md:text-[11px] tracking-[0.3em] uppercase text-[#C9A46A]">
              Harikesh
            </span>
          </span>
          <span
            aria-hidden="true"
            className="hidden sm:block h-6 w-px bg-white/20 mx-0.5 md:mx-1"
          />
          <DeveloperLogo
            decorative
            preload
            className="hidden sm:block h-3.5 md:h-4 w-auto opacity-90 transition-opacity duration-300 group-hover:opacity-100"
          />
        </Link>

        {/* Desktop Navigation */}
        <nav aria-label="Primary" className="hidden lg:flex items-center gap-7 xl:gap-9">
          <ul className="flex items-center gap-6 xl:gap-8">
            {NAV_ITEMS.map((item) => {
              const isActive = pathname === item.href;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={isActive ? 'page' : undefined}
                    className={`relative py-2 text-[11px] font-medium tracking-[0.18em] uppercase transition-colors duration-300 after:absolute after:left-0 after:-bottom-0.5 after:h-px after:w-full after:origin-left after:bg-[#C9A46A] after:transition-transform after:duration-500 ${
                      isActive
                        ? 'text-[#C9A46A] after:scale-x-100'
                        : 'text-white/90 hover:text-[#C9A46A] after:scale-x-0 hover:after:scale-x-100'
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>

          <a
            href={`tel:${CONTACT.phone}`}
            className="hidden xl:inline-flex items-center gap-2 text-[11px] tracking-[0.14em] text-white/90 hover:text-[#C9A46A] transition-colors duration-300"
          >
            <PhoneIcon />
            <span>{CONTACT.phoneDisplay}</span>
          </a>

          <button
            type="button"
            onClick={() => openContactModal({ action: 'enquire', source: 'Header' })}
            data-contact-trigger="header-enquire"
            className={`inline-flex items-center justify-center rounded-full px-6 py-3 text-[11px] font-semibold tracking-[0.2em] uppercase transition-all duration-400 ease-[var(--ease-out)] whitespace-nowrap cursor-pointer ${
              isEnquireActive
                ? 'bg-[#F7F4EE] text-[#101820] ring-1 ring-[#C9A46A]'
                : 'bg-[#C9A46A] text-[#101820] hover:bg-[#F7F4EE] hover:text-[#101820] shadow-[0_8px_24px_-10px_rgba(201,164,106,0.65)]'
            }`}
          >
            Enquire
          </button>
        </nav>

        {/* Mobile / Tablet Hamburger */}
        <button
          type="button"
          onClick={() => setMenuOpen((o) => !o)}
          className="lg:hidden relative z-10 w-11 h-11 -mr-2 flex flex-col items-center justify-center gap-1.5 rounded-full text-white hover:text-[#C9A46A] transition-colors cursor-pointer"
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
        >
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              aria-hidden="true"
              className={`block w-5 h-px bg-current transition-all duration-300 ${
                menuOpen
                  ? i === 0
                    ? 'rotate-45 translate-y-[7px]'
                    : i === 1
                      ? 'opacity-0'
                      : '-rotate-45 -translate-y-[7px]'
                  : ''
              }`}
            />
          ))}
        </button>
      </div>

      {/* Mobile Menu — Seamless Deep Navy Luxury Overlay */}
      <div
        id="mobile-menu"
        inert={!menuOpen}
        className={`lg:hidden absolute inset-x-0 top-full h-[calc(100dvh-var(--header-h))] bg-[#101820]/98 backdrop-blur-xl text-white transition-[opacity,transform] duration-500 ease-[var(--ease-out)] ${
          menuOpen ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-3 pointer-events-none'
        }`}
      >
        <nav aria-label="Mobile" className="content-max h-full flex flex-col justify-between py-8 overflow-y-auto">
          <ul className="flex flex-col">
            {NAV_ITEMS.map((item, i) => {
              const isActive = pathname === item.href;
              return (
                <li key={item.href} className="border-b border-white/10">
                  <Link
                    href={item.href}
                    onClick={closeMenu}
                    aria-current={isActive ? 'page' : undefined}
                    className={`flex items-baseline justify-between py-4 heading-editorial text-3xl transition-colors ${
                      isActive ? 'text-[#C9A46A] italic' : 'text-white hover:text-[#C9A46A]'
                    }`}
                  >
                    <span>{item.label}</span>
                    <span className="text-[11px] font-mono tracking-[0.2em] text-white/45" aria-hidden="true">
                      0{i + 1}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
          <div className="pt-8 flex flex-col gap-3.5">
            <button
              type="button"
              onClick={() => {
                closeMenu();
                openContactModal({ action: 'enquire', source: 'Mobile Header' });
              }}
              className="btn w-full bg-[#C9A46A] text-[#101820] hover:bg-[#F7F4EE]"
            >
              Enquire Now
            </button>
            <a href={`tel:${CONTACT.phone}`} className="btn btn-glass w-full">
              <PhoneIcon />
              Call {CONTACT.phoneDisplay}
            </a>
            <div className="mt-3 flex flex-col items-center gap-2">
              <DeveloperLogo className="h-3.5 w-auto opacity-80" />
              <p className="text-[10px] font-mono tracking-[0.22em] uppercase text-white/50 text-center">
                RERA: {SITE.rera}
              </p>
            </div>
          </div>
        </nav>
      </div>
    </header>
  );
}

function PhoneIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} className="w-3.5 h-3.5 text-[#C9A46A]" aria-hidden="true">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z"
      />
    </svg>
  );
}
