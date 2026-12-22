'use client';

import { useEffect } from 'react';
import Image from 'next/image';

interface HeroBackgroundVideoProps {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  src: string;
  posterSrc: string;
  posterAlt: string;
  isVideoReady: boolean;
  hasError: boolean;
  onCanPlay: () => void;
  onPlaying: () => void;
  onPause: () => void;
  onError: () => void;
  /** When true, omits dark text-readability scrims so the video renders clean and un-dimmed. */
  clean?: boolean;
  label?: string;
}

/**
 * Full-bleed 16:9 hero background video with zero layout shift.
 * - Supports HLS (.m3u8) via native Safari playback or hls.js on Chrome/Firefox/Edge.
 * - Displays an optimized high-priority fallback poster immediately while the video buffers.
 * - Crossfades smoothly into the video once ready, preserving aspect ratio via `object-cover`.
 * - Preserves `.hero-bg-container` for subtle GSAP ScrollTrigger parallax choreography.
 */
export default function HeroBackgroundVideo({
  videoRef,
  src,
  posterSrc,
  posterAlt,
  isVideoReady,
  hasError,
  onCanPlay,
  onPlaying,
  onPause,
  onError,
  clean = true,
  label = 'Harmony Harikesh architectural brand film background',
}: HeroBackgroundVideoProps) {
  const isHls = src.endsWith('.m3u8');

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !isHls) return;

    // Native HLS support (Safari / iOS)
    if (video.canPlayType('application/vnd.apple.mpegurl')) {
      video.src = src;
      return;
    }

    let hlsInstance: import('hls.js').default | null = null;
    let cancelled = false;

    import('hls.js')
      .then(({ default: Hls }) => {
        if (cancelled || !videoRef.current) return;
        if (!Hls.isSupported()) {
          onError();
          return;
        }

        const hls = new Hls({
          enableWorker: true,
          startLevel: -1,
        });
        hlsInstance = hls;
        hls.on(Hls.Events.ERROR, (_event, data) => {
          if (data.fatal) {
            onError();
          }
        });
        hls.loadSource(src);
        hls.attachMedia(videoRef.current);
      })
      .catch(() => {
        if (!cancelled) onError();
      });

    return () => {
      cancelled = true;
      if (hlsInstance) {
        hlsInstance.destroy();
        hlsInstance = null;
      }
    };
  }, [src, isHls, videoRef, onError]);

  return (
    <div className="hero-bg-container absolute inset-0 w-full h-full bg-[#101820] will-change-transform">
      {/* High-priority poster & fallback background — prevents layout shift while video streams */}
      <Image
        src={posterSrc}
        alt={posterAlt}
        fill
        className="object-cover object-center"
        sizes="100vw"
        preload
        fetchPriority="high"
      />

      {/* Full-bleed 16:9 background video */}
      {!hasError && (
        <video
          ref={videoRef}
          src={isHls ? undefined : src}
          poster={posterSrc}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          disablePictureInPicture
          controlsList="nodownload noplaybackrate"
          aria-label={label}
          onLoadedData={onCanPlay}
          onCanPlay={onCanPlay}
          onPlaying={onPlaying}
          onPause={onPause}
          onError={onError}
          className={`video-cinematic object-cover object-center transition-opacity duration-1000 ease-[var(--ease-out)] ${
            isVideoReady ? 'opacity-100' : 'opacity-0'
          }`}
        />
      )}

      {/* Optional readability scrims (disabled in clean cinematic hero mode) */}
      {!clean && (
        <>
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/20 to-black/75 pointer-events-none"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/20 to-transparent pointer-events-none"
          />
        </>
      )}
    </div>
  );
}
