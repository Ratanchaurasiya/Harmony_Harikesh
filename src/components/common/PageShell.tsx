'use client';

import { useEffect, type ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * Multi-page transition wrapper & scroll-choreography controller.
 * - Triggers a subtle, GPU-friendly entrance transition on every route change.
 * - Orchestrates GSAP ScrollTrigger reveals (`[data-reveal]`), hero & architectural parallax,
 *   and SVG cartographic road-drawing animations cleanly per route with full teardown.
 * - Respects `prefers-reduced-motion` and keeps all server-rendered content visible without JS.
 */
export default function PageShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  useEffect(() => {
    if (!window.location.hash) {
      window.scrollTo(0, 0);
    }

    // Ensure the sticky header and WhatsApp concierge are always visible on route navigation.
    const header = document.getElementById('site-header');
    const whatsapp = document.getElementById('whatsapp-concierge');
    if (header) {
      header.classList.remove('header-hidden');
      header.classList.add('header-visible');
    }
    if (whatsapp) {
      whatsapp.classList.remove('whatsapp-hidden');
    }

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      // Subtle scroll parallax for inner page photographic mastheads (keep homepage 16:9 video crisp)
      const heroSection = document.querySelector<HTMLElement>('[data-section="page-hero"]');
      const heroBg = heroSection?.querySelector<HTMLElement>('.hero-bg-container');
      if (heroSection && heroBg) {
        gsap.to(heroBg, {
          yPercent: 14,
          scale: 1.06,
          ease: 'none',
          scrollTrigger: {
            trigger: heroSection,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        });
      }

      // General editorial section / card reveals
      document.querySelectorAll<HTMLElement>('[data-reveal]').forEach((el) => {
        gsap.from(el, {
          y: 28,
          opacity: 0,
          duration: 0.85,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: el,
            start: 'top 88%',
            once: true,
          },
        });
      });

      // Architectural journey parallax & reveal frames
      document.querySelectorAll<HTMLElement>('.arch-journey-stage').forEach((stage) => {
        const visualFrame = stage.querySelector<HTMLElement>('.arch-visual-frame');
        const archImg = stage.querySelector<HTMLElement>('.arch-img');
        const contentPlate = stage.querySelector<HTMLElement>('.arch-content-plate');

        if (visualFrame && archImg) {
          gsap.fromTo(
            archImg,
            { yPercent: -7, scale: 1.09 },
            {
              yPercent: 7,
              scale: 1.0,
              ease: 'none',
              scrollTrigger: {
                trigger: stage,
                start: 'top bottom',
                end: 'bottom top',
                scrub: true,
              },
            }
          );
        }

        if (contentPlate) {
          gsap.from(contentPlate.children, {
            y: 26,
            opacity: 0,
            stagger: 0.08,
            duration: 0.75,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: stage,
              start: 'top 82%',
              once: true,
            },
          });
        }
      });

      // Cartographic map road-drawing & marker animations (Location page)
      const locationSection = document.querySelector<HTMLElement>('[data-section="location"]');
      if (locationSection) {
        locationSection.querySelectorAll<SVGGeometryElement>('[data-road]').forEach((line) => {
          const length = line.getTotalLength?.();
          if (length) {
            gsap.set(line, { strokeDasharray: length, strokeDashoffset: length });
            gsap.to(line, {
              strokeDashoffset: 0,
              duration: 1.6,
              ease: 'power2.out',
              scrollTrigger: {
                trigger: locationSection,
                start: 'top 78%',
                once: true,
              },
            });
          }
        });

        locationSection.querySelectorAll<HTMLElement>('[data-map-marker]').forEach((marker) => {
          gsap.from(marker, {
            scale: 0,
            transformOrigin: 'center center',
            duration: 0.9,
            ease: 'back.out(2)',
            scrollTrigger: {
              trigger: locationSection,
              start: 'top 75%',
              once: true,
            },
          });
        });
      }
    });

    const refreshId = window.setTimeout(() => ScrollTrigger.refresh(), 120);

    return () => {
      window.clearTimeout(refreshId);
      ctx.revert();
    };
  }, [pathname]);

  return (
    <main id="main" key={pathname} className="flex-1 page-enter">
      {children}
    </main>
  );
}
