'use client';

import { useEffect } from 'react';
import Hls from 'hls.js';

interface HeroBackgroundVideoProps {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  src: string;
  posterSrc?: string;
  posterAlt?: string;
  isVideoReady?: boolean;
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
 * Full-bleed 16:9 hero background video with zero image flash or layout shift.
 * - Renders the <video> directly at full opacity (no static poster image overlay).
 * - Supports HLS (.m3u8) via native Safari playback or hls.js on Chrome/Firefox/Edge.
 * - Preserves `.hero-bg-container` for subtle GSAP ScrollTrigger parallax choreography.
 */
export default function HeroBackgroundVideo({
  videoRef,
  src,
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

    video.defaultMuted = true;
    video.muted = true;

    // Native HLS support (Safari / iOS)
    if (video.canPlayType('application/vnd.apple.mpegurl')) {
      video.src = src;
      video.play().catch(() => {});
      return;
    }

    if (!Hls.isSupported()) {
      onError();
      return;
    }

    const hls = new Hls({
      enableWorker: true,
      startLevel: -1,
      lowLatencyMode: false,
      maxBufferLength: 30,
    });

    hls.on(Hls.Events.MANIFEST_PARSED, () => {
      video.muted = true;
      video.play().catch(() => {});
    });

    hls.on(Hls.Events.ERROR, (_event, data) => {
      if (data.fatal) {
        onError();
      }
    });

    hls.loadSource(src);
    hls.attachMedia(video);

    return () => {
      hls.destroy();
    };
  }, [src, isHls, videoRef, onError]);

  return (
    <div className="hero-bg-container absolute inset-0 w-full h-full bg-[#101820] will-change-transform">
      {!hasError && (
        <video
          ref={videoRef}
          src={isHls ? undefined : src}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          disablePictureInPicture
          controlsList="nodownload noplaybackrate"
          aria-label={label}
          onLoadedData={onCanPlay}
          onCanPlay={onCanPlay}
          onPlaying={onPlaying}
          onPause={onPause}
          onError={onError}
          className="video-cinematic object-cover object-center"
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
