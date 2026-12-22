'use client';

import { MEDIA } from '@/lib/constants';
import { useSmartVideoAudio } from '@/hooks/useSmartVideoAudio';
import HeroBackgroundVideo from '@/components/HeroBackgroundVideo';
import HeroAudioControl from '@/components/HeroAudioControl';

/**
 * Clean full-screen 16:9 cinematic homepage video hero.
 * - On desktop (lg+), spans full viewport height starting seamlessly behind the transparent dark header.
 * - On tablet & mobile (< lg), uses Deep Navy (#101820) top inset equal to the header height with
 *   exact 16:9 aspect framing so the compact mobile header never overlaps the video or its branding.
 * - Zero text overlays, headings, badges, or CTAs over the video.
 * - Only displays the unobtrusive dark translucent + champagne gold audio control when needed.
 */
export default function S01_Hero() {
  const {
    videoRef,
    containerRef,
    audioStatus,
    isVideoReady,
    hasError,
    enableSound,
    toggleMute,
    handleCanPlay,
    handlePlaying,
    handlePause,
    handleError,
  } = useSmartVideoAudio({
    autoUnmuteDelayMs: 3000,
    homePath: '/',
    visibilityThreshold: 0.35,
  });

  return (
    <section
      ref={containerRef}
      id="hero"
      data-section="hero"
      aria-label="Harmony Harikesh cinematic brand film"
      className="relative w-full bg-[#101820] pt-[var(--header-h)] lg:pt-0"
    >
      <div className="relative w-full h-[62svh] min-h-[420px] sm:h-[74svh] lg:h-svh lg:min-h-[600px] overflow-hidden bg-[#101820]">
        {/* Clean full-bleed 16:9 background video — no text or promotional overlays */}
        <HeroBackgroundVideo
          videoRef={videoRef}
          src={MEDIA.heroBackgroundVideo}
          posterSrc={MEDIA.towers.front}
          posterAlt="Harmony Harikesh — three 31-storey towers at Science City Road, Ahmedabad"
          isVideoReady={isVideoReady}
          hasError={hasError}
          onCanPlay={handleCanPlay}
          onPlaying={handlePlaying}
          onPause={handlePause}
          onError={handleError}
          clean
        />

        {/* Subtle bottom edge blend into the Deep Navy (#101820) introduction section below */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#101820]/70 to-transparent pointer-events-none"
        />

        {/* Only permitted video-related control: unobtrusive top-right audio control below the header */}
        {audioStatus !== 'initializing' && (
          <div className="absolute top-3 right-3 sm:top-4 sm:right-5 lg:top-[calc(var(--header-h)+1.25rem)] lg:right-8 z-20">
            <HeroAudioControl
              audioStatus={audioStatus}
              onEnableSound={enableSound}
              onToggleMute={toggleMute}
            />
          </div>
        )}
      </div>
    </section>
  );
}
