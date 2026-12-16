'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import { GALLERY, type GalleryCategory } from '@/lib/constants';

const FILTERS: ('All' | GalleryCategory)[] = ['All', 'Architecture', 'Interiors', 'Amenities'];

/**
 * Filterable gallery with an accessible lightbox.
 * Uses the native <dialog> element for focus trapping and Esc-to-close;
 * ←/→ move between images while it is open.
 */
export default function S14_Gallery() {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('All');
  const [index, setIndex] = useState<number | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const items = useMemo(
    () => (filter === 'All' ? GALLERY : GALLERY.filter((g) => g.category === filter)),
    [filter]
  );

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

  /* Roving focus between filter tabs (WAI-ARIA tabs pattern) */
  const onTabKey = (e: React.KeyboardEvent, i: number) => {
    const dir = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!dir) return;
    e.preventDefault();
    const next = (i + dir + FILTERS.length) % FILTERS.length;
    setFilter(FILTERS[next]);
    tabRefs.current[next]?.focus();
  };

  const current = index !== null ? items[index] : null;

  return (
    <section id="gallery" data-section="gallery" aria-labelledby="gallery-heading" className="relative bg-surface section-padding">
      <div className="content-max">
        <div className="mb-10 md:mb-14 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div>
            <span className="eyebrow mb-4">Media &amp; Gallery</span>
            <h2 id="gallery-heading" className="heading-editorial text-4xl md:text-6xl lg:text-7xl">
              Inside <span className="italic text-accent-ink">Harmony Harikesh</span>
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Filter gallery"
            className="inline-flex flex-wrap sm:flex-nowrap shrink-0 gap-1 p-1 rounded-2xl sm:rounded-full bg-white/70 border border-[#E0D8CC] self-start lg:self-auto"
          >
            {FILTERS.map((f, i) => {
              const selected = f === filter;
              return (
                <button
                  key={f}
                  ref={(el) => {
                    tabRefs.current[i] = el;
                  }}
                  role="tab"
                  type="button"
                  aria-selected={selected}
                  aria-controls="gallery-grid"
                  tabIndex={selected ? 0 : -1}
                  onClick={() => setFilter(f)}
                  onKeyDown={(e) => onTabKey(e, i)}
                  className={`px-4 sm:px-5 py-2.5 rounded-full text-[10px] sm:text-[11px] font-medium tracking-[0.18em] uppercase transition-colors duration-300 ${
                    selected ? 'bg-[#1A1A1A] text-white' : 'text-[#2C2C2C]/75 hover:text-[#2C2C2C]'
                  }`}
                >
                  {f}
                </button>
              );
            })}
          </div>
        </div>

        <ul id="gallery-grid" role="tabpanel" aria-label={`${filter} images`} className="columns-2 md:columns-3 lg:columns-4 gap-3 sm:gap-4">
          {items.map((item, i) => (
            <li key={item.src} className="mb-3 sm:mb-4 break-inside-avoid">
              <button
                type="button"
                onClick={() => open(i)}
                className={`group relative media-frame media-zoom block w-full rounded-[var(--radius-md)] ${
                  item.portrait ? 'aspect-[3/4]' : 'aspect-[4/3]'
                }`}
                aria-label={`Open image: ${item.alt}`}
              >
                <Image src={item.src} alt={item.alt} fill className="object-cover" sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw" />
                <span className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-500" />
                <span className="absolute left-3 bottom-3 right-3 flex items-center justify-between text-left text-white text-[10px] tracking-[0.18em] uppercase opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 group-focus-visible:opacity-100 group-focus-visible:translate-y-0 transition-all duration-500">
                  <span>{item.category}</span>
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 3.75v4.5m0-4.5h4.5m-4.5 0L9 9M3.75 20.25v-4.5m0 4.5h4.5m-4.5 0L9 15M20.25 3.75h-4.5m4.5 0v4.5m0-4.5L15 9m5.25 11.25h-4.5m4.5 0v-4.5m0 4.5L15 15" />
                  </svg>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      {/* Lightbox */}
      <dialog
        ref={dialogRef}
        aria-label="Image viewer"
        className="m-0 p-0 w-screen h-dvh max-w-none max-h-none bg-black/95 text-white backdrop:bg-black/80"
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
                className="w-11 h-11 rounded-full glass flex items-center justify-center hover:bg-white hover:text-black transition-colors"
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
              className="absolute left-2 sm:left-6 top-1/2 -translate-y-1/2 w-11 h-11 sm:w-12 sm:h-12 rounded-full glass flex items-center justify-center hover:bg-white hover:text-black transition-colors"
              aria-label="Previous image"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
              </svg>
            </button>
            <button
              type="button"
              onClick={() => step(1)}
              className="absolute right-2 sm:right-6 top-1/2 -translate-y-1/2 w-11 h-11 sm:w-12 sm:h-12 rounded-full glass flex items-center justify-center hover:bg-white hover:text-black transition-colors"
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
