'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import Link from '@/components/common/AppLink';
import { GALLERY, MEDIA, ROUTES, type GalleryCategory } from '@/lib/constants';

const FILTERS: ('All' | GalleryCategory)[] = ['All', 'Architecture', 'Interiors', 'Amenities'];

/**
 * Section 8 — Interactive Gallery Preview on Homepage.
 * Curated architectural, exterior, interior, and amenity photographs with an accessible
 * lightbox + featured official brand film, linking to the full `/gallery` archive.
 */
export default function HomeGalleryPreview() {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('All');
  const [index, setIndex] = useState<number | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  const items = useMemo(() => {
    if (filter === 'All') {
      // Curated balanced preview across Architecture, Interiors & Amenities
      return [
        GALLERY[0], // Three towers front
        GALLERY[1], // Living room
        GALLERY[2], // Sky deck aerial
        GALLERY[3], // Entrance foyer
        GALLERY[4], // Master bedroom
        GALLERY[6], // Clubhouse evening
      ];
    }
    return GALLERY.filter((g) => g.category === filter).slice(0, 6);
  }, [filter]);

  const open = (i: number) => {
    setIndex(i);
    dialogRef.current?.showModal();
  };

  const close = useCallback(() => dialogRef.current?.close(), []);

  const step = useCallback(
    (dir: 1 | -1) => setIndex((i) => (i === null ? i : (i + dir + items.length) % items.length)),
    [items.length]
  );

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') step(1);
      if (e.key === 'ArrowLeft') step(-1);
    };
    const onClose = () => setIndex(null);
    dialog.addEventListener('keydown', onKey);
    dialog.addEventListener('close', onClose);
    return () => {
      dialog.removeEventListener('keydown', onKey);
      dialog.removeEventListener('close', onClose);
    };
  }, [step]);

  const current = index !== null ? items[index] : null;

  return (
    <section
      id="gallery-preview"
      aria-labelledby="gallery-preview-heading"
      className="relative bg-[#101820] text-white section-padding overflow-hidden"
    >
      <div className="content-max">
        {/* Header + Filter Controls */}
        <div
          data-reveal
          className="mb-10 md:mb-14 flex flex-col lg:flex-row lg:items-end justify-between gap-8 pb-8 border-b border-white/10"
        >
          <div>
            <span className="eyebrow eyebrow-light mb-4">Chapter 05 — Visual Archive</span>
            <h2
              id="gallery-preview-heading"
              className="heading-editorial text-4xl sm:text-5xl md:text-6xl text-white"
            >
              Inside <span className="italic text-[#C9A46A]">Harmony Harikesh</span>
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Filter gallery preview"
            className="inline-flex flex-wrap sm:flex-nowrap shrink-0 gap-1 p-1 rounded-2xl sm:rounded-full bg-white/[0.06] border border-white/15 self-start lg:self-auto"
          >
            {FILTERS.map((f) => {
              const selected = f === filter;
              return (
                <button
                  key={f}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setFilter(f)}
                  className={`px-4 py-2 rounded-full text-[10px] sm:text-[11px] font-medium tracking-[0.16em] uppercase transition-colors duration-300 cursor-pointer ${
                    selected
                      ? 'bg-[#C9A46A] text-[#101820]'
                      : 'text-white/75 hover:text-white'
                  }`}
                >
                  {f}
                </button>
              );
            })}
          </div>
        </div>

        {/* Curated 6-Frame Responsive Photographic Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {items.map((item, i) => (
            <button
              key={item.src}
              type="button"
              onClick={() => open(i)}
              className="group relative media-frame media-zoom block w-full h-[270px] sm:h-[310px] rounded-[var(--radius-md)] border border-white/10 overflow-hidden cursor-pointer text-left"
              aria-label={`Inspect image: ${item.alt}`}
            >
              <Image
                src={item.src}
                alt={item.alt}
                fill
                className="object-cover object-center"
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              />
              <span className="absolute inset-0 bg-gradient-to-t from-[#101820]/80 via-transparent to-transparent opacity-80 group-hover:opacity-95 transition-opacity duration-500" />
              <span className="absolute left-4 right-4 bottom-4 flex items-center justify-between gap-3 text-white">
                <span>
                  <span className="block text-[9px] font-mono tracking-[0.22em] uppercase text-[#C9A46A]">
                    {item.category}
                  </span>
                  <span className="block text-xs sm:text-sm text-white/90 font-light line-clamp-1 mt-0.5">
                    {item.alt}
                  </span>
                </span>
                <span className="w-8 h-8 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 flex items-center justify-center shrink-0 group-hover:bg-[#C9A46A] group-hover:text-[#101820] group-hover:border-[#C9A46A] transition-colors">
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.6} aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 3.75v4.5m0-4.5h4.5m-4.5 0L9 9M20.25 3.75h-4.5m4.5 0v4.5m0-4.5L15 9M3.75 20.25v-4.5m0 4.5h4.5m-4.5 0L9 15M20.25 20.25h-4.5m4.5 0v-4.5m0 4.5L15 15" />
                  </svg>
                </span>
              </span>
            </button>
          ))}
        </div>

        {/* Curated Archive Summary + View Full Gallery CTA (Pure Architecture — Zero Influencer Content) */}
        <div
          data-reveal
          className="mt-12 sm:mt-16 pt-12 border-t border-white/10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center"
        >
          <div className="lg:col-span-7">
            <div className="media-frame media-zoom relative aspect-video w-full rounded-[var(--radius-md)] overflow-hidden border border-white/10 shadow-[var(--shadow-lift)]">
              <Image
                src={MEDIA.towers.skyline}
                alt="Harmony Harikesh architectural skyline on Science City Road, Ahmedabad"
                fill
                className="object-cover object-center"
                sizes="(max-width: 1024px) 100vw, 58vw"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#101820]/80 via-transparent to-transparent pointer-events-none" />
              <span className="absolute bottom-4 left-5 text-[10px] font-mono tracking-[0.2em] uppercase text-[#C9A46A]">
                Architectural Portfolio · Science City Road
              </span>
            </div>
          </div>
          <div className="lg:col-span-5 space-y-6">
            <span className="eyebrow eyebrow-light">Curated Photography</span>
            <h3 className="heading-editorial text-3xl sm:text-4xl text-white leading-snug">
              Explore the Complete <span className="italic text-[#C9A46A]">Visual Collection</span>
            </h3>
            <p className="text-sm sm:text-base text-white/75 font-light leading-relaxed">
              Browse every architectural perspective, furnished 4 BHK interior suite, and podium sanctuary in our
              full-resolution gallery.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link href={ROUTES.gallery} className="btn btn-primary">
                View Full Gallery
                <svg className="btn-arrow" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12h15m0 0l-6.75-6.75M19.5 12l-6.75 6.75" />
                </svg>
              </Link>
              <Link href={ROUTES.residences} className="btn btn-glass">
                Explore Residences
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Accessible Lightbox */}
      <dialog
        ref={dialogRef}
        aria-label="Gallery preview image viewer"
        className="m-0 p-0 w-screen h-dvh max-w-none max-h-none bg-black/95 text-white backdrop:bg-black/85"
        onClick={(e) => {
          if (e.target === e.currentTarget) close();
        }}
      >
        {current && (
          <div className="relative w-full h-full flex flex-col">
            <div className="flex items-center justify-between px-4 sm:px-8 py-4 text-[11px] tracking-[0.2em] uppercase text-white/75">
              <span aria-live="polite">
                {index! + 1} / {items.length} · {current.category}
              </span>
              <button
                type="button"
                onClick={close}
                className="w-11 h-11 rounded-full glass flex items-center justify-center hover:bg-[#C9A46A] hover:text-[#101820] transition-colors cursor-pointer"
                aria-label="Close image viewer"
                autoFocus
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <figure className="relative flex-1 mx-4 sm:mx-20 mb-4">
              <Image
                key={current.src}
                src={current.src}
                alt={current.alt}
                fill
                className="object-contain lightbox-enter"
                sizes="100vw"
              />
            </figure>
            <p className="px-6 pb-6 text-center text-sm text-white/75">{current.alt}</p>

            <button
              type="button"
              onClick={() => step(-1)}
              className="absolute left-2 sm:left-6 top-1/2 -translate-y-1/2 w-11 h-11 sm:w-12 sm:h-12 rounded-full glass flex items-center justify-center hover:bg-[#C9A46A] hover:text-[#101820] transition-colors cursor-pointer"
              aria-label="Previous image"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
              </svg>
            </button>
            <button
              type="button"
              onClick={() => step(1)}
              className="absolute right-2 sm:right-6 top-1/2 -translate-y-1/2 w-11 h-11 sm:w-12 sm:h-12 rounded-full glass flex items-center justify-center hover:bg-[#C9A46A] hover:text-[#101820] transition-colors cursor-pointer"
              aria-label="Next image"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
              </svg>
            </button>
          </div>
        )}
      </dialog>
    </section>
  );
}
