'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';

export type HeroAudioStatus = 'initializing' | 'enabled' | 'blocked' | 'muted_by_user';

interface NetworkInformationLike {
  saveData?: boolean;
  effectiveType?: string;
}

interface NavigatorWithConnection extends Navigator {
  connection?: NetworkInformationLike;
}

export interface UseSmartVideoAudioOptions {
  /** Continuous dwell time on the active homepage before attempting to enable audio (ms). */
  autoUnmuteDelayMs?: number;
  /** Route path considered the homepage. Defaults to '/'. */
  homePath?: string;
  /** Minimum viewport visibility ratio for the hero section to count as active. */
  visibilityThreshold?: number;
}

export interface UseSmartVideoAudioReturn {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  containerRef: React.RefObject<HTMLElement | null>;
  audioStatus: HeroAudioStatus;
  isPlaying: boolean;
  isVideoReady: boolean;
  hasError: boolean;
  enableSound: () => void;
  toggleMute: () => void;
  handleCanPlay: () => void;
  handlePlaying: () => void;
  handlePause: () => void;
  handleError: () => void;
}

/**
 * Coordinates full-screen homepage background video playback with browser-compliant
 * intelligent audio activation:
 * 1. Starts playing immediately in muted mode.
 * 2. Tracks continuous active dwell on the homepage (tab visible, on home route, hero in view).
 * 3. After `autoUnmuteDelayMs` (default 3000ms), attempts once to unmute automatically.
 * 4. If blocked by browser autoplay policies, stays muted and exposes `audioStatus === 'blocked'`
 *    so an unobtrusive "Click to Enable Sound" button can be shown — never nagging or forcing audio.
 * 5. Pauses and mutes whenever the visitor switches tabs, scrolls past the hero, or navigates away,
 *    and cleanly resumes appropriate playback upon returning without reloading the media.
 */
export function useSmartVideoAudio({
  autoUnmuteDelayMs = 3000,
  homePath = '/',
  visibilityThreshold = 0.35,
}: UseSmartVideoAudioOptions = {}): UseSmartVideoAudioReturn {
  const pathname = usePathname();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const containerRef = useRef<HTMLElement | null>(null);

  const [audioStatus, setAudioStatus] = useState<HeroAudioStatus>('initializing');
  const [isPlaying, setIsPlaying] = useState(false);
  const [isVideoReady, setIsVideoReady] = useState(false);
  const [hasError, setHasError] = useState(false);

  // Mutable lifecycle refs so timers & event listeners always read fresh state without re-binding.
  const isHomeRouteRef = useRef(pathname === homePath);
  const isInViewportRef = useRef(true);
  const isTabVisibleRef = useRef(true);
  const autoAttemptDoneRef = useRef(false);
  const wasAudioEnabledRef = useRef(false);
  const userMutedRef = useRef(false);
  const dwellTimerRef = useRef<number | null>(null);
  const attemptIdRef = useRef(0);

  const clearDwellTimer = useCallback(() => {
    if (dwellTimerRef.current !== null) {
      window.clearTimeout(dwellTimerRef.current);
      dwellTimerRef.current = null;
    }
  }, []);

  const isHomepageActive = useCallback(() => {
    return isHomeRouteRef.current && isTabVisibleRef.current && isInViewportRef.current;
  }, []);

  const safePlayMuted = useCallback((video: HTMLVideoElement) => {
    video.muted = true;
    const playPromise = video.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        // Ignore transient AbortError / autoplay rejections during fast navigation.
      });
    }
  }, []);

  const pauseAndMute = useCallback(() => {
    clearDwellTimer();
    attemptIdRef.current += 1;
    const video = videoRef.current;
    if (!video) return;
    video.muted = true;
    if (!video.paused) {
      video.pause();
    }
  }, [clearDwellTimer]);

  const attemptUnmute = useCallback(
    async (isAutomatic: boolean) => {
      const video = videoRef.current;
      if (!video || !isHomepageActive() || userMutedRef.current) return;

      if (isAutomatic) {
        if (autoAttemptDoneRef.current) return;
        autoAttemptDoneRef.current = true;
      }

      const attemptId = ++attemptIdRef.current;

      video.muted = false;
      video.volume = 1;

      try {
        await video.play();

        // Chromium may pause an already-playing element asynchronously right after unmuting
        // when no user activation exists. Verify playback stayed alive after a brief tick.
        await new Promise<void>((resolve) => {
          window.setTimeout(resolve, 150);
        });

        if (attemptId !== attemptIdRef.current || !isHomepageActive()) {
          video.muted = true;
          if (!isHomepageActive() && !video.paused) video.pause();
          return;
        }

        if (video.paused || video.muted) {
          throw new DOMException('Unmuted playback was blocked by browser policy.', 'NotAllowedError');
        }

        wasAudioEnabledRef.current = true;
        setAudioStatus('enabled');
      } catch {
        if (attemptId !== attemptIdRef.current) return;
        wasAudioEnabledRef.current = false;
        video.muted = true;
        if (isHomepageActive()) {
          safePlayMuted(video);
        }
        setAudioStatus('blocked');
      }
    },
    [isHomepageActive, safePlayMuted]
  );

  const syncPlaybackWithVisibility = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;

    if (!isHomepageActive()) {
      pauseAndMute();
      return;
    }

    // Homepage is active and visible again.
    if (userMutedRef.current) {
      safePlayMuted(video);
      return;
    }

    if (wasAudioEnabledRef.current) {
      // Resume with audio if previously active, falling back gracefully if blocked.
      void attemptUnmute(false);
      return;
    }

    // Resume muted playback.
    safePlayMuted(video);

    // If the 3-second automatic unmute hasn't been attempted yet, start a fresh
    // continuous dwell timer now that the visitor is actively viewing the homepage.
    if (!autoAttemptDoneRef.current && dwellTimerRef.current === null) {
      dwellTimerRef.current = window.setTimeout(() => {
        dwellTimerRef.current = null;
        void attemptUnmute(true);
      }, autoUnmuteDelayMs);
    }
  }, [attemptUnmute, autoUnmuteDelayMs, isHomepageActive, pauseAndMute, safePlayMuted]);

  // Keep route active state in sync if client-side navigation happens.
  useEffect(() => {
    isHomeRouteRef.current = pathname === homePath;
    syncPlaybackWithVisibility();
  }, [pathname, homePath, syncPlaybackWithVisibility]);

  // Set up smart preload, IntersectionObserver, document visibility, and page lifecycle listeners.
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    // Ensure initial muted autoplay state for all browsers (especially Safari/iOS).
    video.defaultMuted = true;
    video.muted = true;

    // Upgrade preload to "auto" only when network & user preferences make it appropriate.
    const connection = (navigator as NavigatorWithConnection).connection;
    const isSlowOrDataSaver =
      Boolean(connection?.saveData) ||
      connection?.effectiveType === '2g' ||
      connection?.effectiveType === 'slow-2g';
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    video.preload = !isSlowOrDataSaver && !prefersReducedMotion ? 'auto' : 'metadata';

    isTabVisibleRef.current = !document.hidden;

    const observedTarget = containerRef.current ?? video;
    const observer = new IntersectionObserver(
      ([entry]) => {
        isInViewportRef.current =
          entry.isIntersecting && entry.intersectionRatio >= visibilityThreshold;
        syncPlaybackWithVisibility();
      },
      { threshold: [0, visibilityThreshold, 0.75] }
    );
    observer.observe(observedTarget);

    const onVisibilityChange = () => {
      isTabVisibleRef.current = !document.hidden;
      syncPlaybackWithVisibility();
    };

    const onPageHide = () => {
      isTabVisibleRef.current = false;
      pauseAndMute();
    };

    const onPageShow = () => {
      isTabVisibleRef.current = !document.hidden;
      syncPlaybackWithVisibility();
    };

    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('pagehide', onPageHide);
    window.addEventListener('pageshow', onPageShow);

    // Kick off initial muted playback & continuous 3s dwell timer.
    syncPlaybackWithVisibility();

    // If the SSR <video> already buffered a frame before hydration attached React handlers,
    // sync the ready state asynchronously so the video crossfades in cleanly.
    let readyRafId: number | null = null;
    if (video.readyState >= 2) {
      readyRafId = window.requestAnimationFrame(() => {
        setIsVideoReady(true);
        if (!video.paused) setIsPlaying(true);
      });
    }

    return () => {
      if (readyRafId !== null) window.cancelAnimationFrame(readyRafId);
      clearDwellTimer();
      attemptIdRef.current += 1;
      observer.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('pagehide', onPageHide);
      window.removeEventListener('pageshow', onPageShow);
      video.muted = true;
      if (!video.paused) {
        video.pause();
      }
    };
  }, [clearDwellTimer, pauseAndMute, syncPlaybackWithVisibility, visibilityThreshold]);

  // Direct user interaction handler for "Click to Enable Sound" (always runs inside user gesture).
  const enableSound = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;

    clearDwellTimer();
    attemptIdRef.current += 1;
    autoAttemptDoneRef.current = true;
    userMutedRef.current = false;

    video.muted = false;
    video.volume = 1;

    const playPromise = video.play();
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise
        .then(() => {
          wasAudioEnabledRef.current = true;
          setAudioStatus('enabled');
        })
        .catch(() => {
          wasAudioEnabledRef.current = false;
          video.muted = true;
          setAudioStatus('blocked');
        });
    } else {
      wasAudioEnabledRef.current = true;
      setAudioStatus('enabled');
    }
  }, [clearDwellTimer]);

  const toggleMute = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;

    if (audioStatus === 'enabled' && !video.muted) {
      clearDwellTimer();
      attemptIdRef.current += 1;
      autoAttemptDoneRef.current = true;
      userMutedRef.current = true;
      wasAudioEnabledRef.current = false;
      video.muted = true;
      setAudioStatus('muted_by_user');
    } else {
      enableSound();
    }
  }, [audioStatus, clearDwellTimer, enableSound]);

  const handleCanPlay = useCallback(() => {
    setIsVideoReady(true);
    setHasError(false);
  }, []);

  const handlePlaying = useCallback(() => {
    setIsPlaying(true);
    setIsVideoReady(true);
    setHasError(false);
  }, []);

  const handlePause = useCallback(() => {
    setIsPlaying(false);
  }, []);

  const handleError = useCallback(() => {
    setHasError(true);
    setIsPlaying(false);
  }, []);

  return {
    videoRef,
    containerRef,
    audioStatus,
    isPlaying,
    isVideoReady,
    hasError,
    enableSound,
    toggleMute,
    handleCanPlay,
    handlePlaying,
    handlePause,
    handleError,
  };
}
