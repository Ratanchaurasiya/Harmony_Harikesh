'use client';

import type { HeroAudioStatus } from '@/hooks/useSmartVideoAudio';

interface HeroAudioControlProps {
  audioStatus: HeroAudioStatus;
  onEnableSound: () => void;
  onToggleMute: () => void;
}

/**
 * Refined, dark translucent + champagne-gold audio control pill.
 * - Hidden during the initial 3-second silent dwell while automatic audio is pending.
 * - Displays "Click to Enable Sound" in dark navy translucent glass with champagne-gold text
 *   if browser autoplay policies block sound.
 * - Transitions to a sleek "Sound On" / "Sound Off" toggle once active or muted.
 */
export default function HeroAudioControl({
  audioStatus,
  onEnableSound,
  onToggleMute,
}: HeroAudioControlProps) {
  if (audioStatus === 'initializing') {
    return null;
  }

  const isBlocked = audioStatus === 'blocked';
  const isSoundOn = audioStatus === 'enabled';

  return (
    <button
      type="button"
      onClick={isBlocked ? onEnableSound : onToggleMute}
      aria-pressed={isSoundOn}
      aria-label={
        isBlocked
          ? 'Click to enable background video sound'
          : isSoundOn
            ? 'Mute background video sound'
            : 'Enable background video sound'
      }
      data-hero-audio-control
      data-audio-status={audioStatus}
      className={`group inline-flex items-center gap-2.5 px-4 py-2 rounded-full text-[10px] sm:text-[11px] font-sans font-medium tracking-[0.18em] uppercase transition-all duration-400 ease-[var(--ease-out)] cursor-pointer backdrop-blur-md ${
        isBlocked
          ? 'bg-[#101820]/80 hover:bg-[#C9A46A] text-[#C9A46A] hover:text-[#101820] border border-[#C9A46A]/65 hover:border-[#C9A46A] shadow-[0_8px_28px_-8px_rgba(0,0,0,0.7)]'
          : isSoundOn
            ? 'bg-[#101820]/75 hover:bg-[#C9A46A] text-[#C9A46A] hover:text-[#101820] border border-[#C9A46A]/45 hover:border-[#C9A46A]'
            : 'bg-[#101820]/70 hover:bg-[#C9A46A] text-white/90 hover:text-[#101820] border border-white/20 hover:border-[#C9A46A]'
      }`}
    >
      <span className="relative flex items-center justify-center w-4 h-4 shrink-0" aria-hidden="true">
        {isBlocked && (
          <span className="absolute -inset-1 rounded-full border border-[#C9A46A]/60 animate-ping opacity-55" />
        )}
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.65}
          className="relative w-3.5 h-3.5"
        >
          <path strokeLinejoin="round" d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" />
          {isSoundOn ? (
            <path strokeLinecap="round" d="M15.5 9a4 4 0 010 6M18 6.5a7.5 7.5 0 010 11" />
          ) : (
            <path strokeLinecap="round" d="M16 9.5l5 5m0-5l-5 5" />
          )}
        </svg>
      </span>
      <span className="whitespace-nowrap">
        {isBlocked ? 'Click to Enable Sound' : isSoundOn ? 'Sound On' : 'Sound Off'}
      </span>
    </button>
  );
}
