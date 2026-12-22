'use client';

import { useRef, useState, type RefObject } from 'react';
import Image from 'next/image';
import Link from '@/components/common/AppLink';
import { useContactModal } from '@/components/contact/ContactModalProvider';
import { MEDIA, ROUTES, SITE } from '@/lib/constants';

/**
 * Verified unique campaign video registry keyed by content checksum / storage ETag.
 * Guarantees each unique creator campaign video appears strictly once on `/campaigns`,
 * mapped 1-to-1 to its verified creator.
 */
interface CampaignVideoAsset {
  id: 'rj-kunal' | 'nidhi' | 'dhruvik';
  checksum: string;
  src: string;
}

const RAW_CAMPAIGN_VIDEOS: readonly CampaignVideoAsset[] = [
  {
    id: 'rj-kunal',
    checksum: 'etag:af478f3e94ce178f167b88fc2f706c1e-11',
    src: MEDIA.campaigns.rjKunal.video,
  },
  {
    id: 'nidhi',
    checksum: 'etag:6ac321bfaef53e4a79b578bb623efd59-9',
    src: MEDIA.campaigns.nidhi.video,
  },
  {
    id: 'dhruvik',
    checksum: 'etag:db6d6be216e013108e7c34009db9e9d8-37',
    src: MEDIA.campaigns.dhruvik.video,
  },
];

function deduplicateCampaignVideos(items: readonly CampaignVideoAsset[]): CampaignVideoAsset[] {
  const seenChecksums = new Set<string>();
  const seenUrls = new Set<string>();
  return items.filter((item) => {
    if (seenChecksums.has(item.checksum) || seenUrls.has(item.src)) return false;
    seenChecksums.add(item.checksum);
    seenUrls.add(item.src);
    return true;
  });
}

const UNIQUE_CAMPAIGN_VIDEOS = deduplicateCampaignVideos(RAW_CAMPAIGN_VIDEOS);

function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return '';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

function pauseOtherCampaignVideos(current: HTMLVideoElement | null) {
  document.querySelectorAll<HTMLVideoElement>('video[data-campaign-film]').forEach((v) => {
    if (v !== current && !v.paused) v.pause();
  });
}

function useCampaignVideoControls(videoRef: RefObject<HTMLVideoElement | null>) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [durationLabel, setDurationLabel] = useState('');

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      pauseOtherCampaignVideos(video);
      video.play().catch(() => {});
    } else {
      video.pause();
    }
  };

  const toggleMute = () => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = !video.muted;
    setIsMuted(video.muted);
  };

  const openFullscreen = () => {
    const video = videoRef.current as
      | (HTMLVideoElement & { webkitEnterFullscreen?: () => void })
      | null;
    if (!video) return;
    if (typeof video.requestFullscreen === 'function') {
      video.requestFullscreen().catch(() => {});
    } else if (typeof video.webkitEnterFullscreen === 'function') {
      video.webkitEnterFullscreen();
    }
  };

  const videoHandlers = {
    onLoadedMetadata: (e: React.SyntheticEvent<HTMLVideoElement>) => {
      const dur = formatDuration(e.currentTarget.duration);
      if (dur) setDurationLabel(dur);
    },
    onPlay: (e: React.SyntheticEvent<HTMLVideoElement>) => {
      pauseOtherCampaignVideos(e.currentTarget);
      setIsPlaying(true);
    },
    onPause: () => setIsPlaying(false),
    onEnded: () => setIsPlaying(false),
    onVolumeChange: (e: React.SyntheticEvent<HTMLVideoElement>) => {
      setIsMuted(e.currentTarget.muted);
    },
  };

  return {
    isPlaying,
    isMuted,
    durationLabel,
    togglePlay,
    toggleMute,
    openFullscreen,
    videoHandlers,
  };
}

function PlayPauseIcon({ isPlaying }: { isPlaying: boolean }) {
  return isPlaying ? (
    <svg viewBox="0 0 16 16" fill="currentColor" className="w-3.5 h-3.5" aria-hidden="true">
      <rect x="3.5" y="2.5" width="3" height="11" rx="0.8" />
      <rect x="9.5" y="2.5" width="3" height="11" rx="0.8" />
    </svg>
  ) : (
    <svg viewBox="0 0 16 16" fill="currentColor" className="w-3.5 h-3.5" aria-hidden="true">
      <path d="M4.2 2.8a.75.75 0 011.14-.64l8 5.2a.75.75 0 010 1.28l-8 5.2A.75.75 0 014.2 13.2V2.8z" />
    </svg>
  );
}

function VolumeIcon({ isMuted, className }: { isMuted: boolean; className?: string }) {
  return isMuted ? (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      className={className ?? 'w-3.5 h-3.5 text-[#9E7B42]'}
      aria-hidden="true"
    >
      <path d="M3 6.2h2.6L9 3.4v9.2L5.6 9.8H3z" strokeLinejoin="round" />
      <path d="M11.4 6.2l2.6 3.6M14 6.2l-2.6 3.6" strokeLinecap="round" />
    </svg>
  ) : (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      className={className ?? 'w-3.5 h-3.5 text-[#9E7B42]'}
      aria-hidden="true"
    >
      <path d="M3 6.2h2.6L9 3.4v9.2L5.6 9.8H3z" strokeLinejoin="round" />
      <path d="M11.3 5.5a3.5 3.5 0 010 5M13 3.8a6 6 0 010 8.4" strokeLinecap="round" />
    </svg>
  );
}

function ExpandIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      className={className ?? 'w-3.5 h-3.5 text-[#9E7B42]'}
      aria-hidden="true"
    >
      <path
        d="M10 2.5h3.5V6M6 13.5H2.5V10M13.5 2.5L9.5 6.5M2.5 13.5l4-4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function DurationBadge({
  duration,
  dark = false,
}: {
  duration: string;
  dark?: boolean;
}) {
  if (!duration) return null;
  return (
    <span
      className={`inline-flex items-center gap-1.5 text-xs font-mono shrink-0 ${
        dark ? 'text-white/65' : 'text-[#6B7280]'
      }`}
    >
      <svg
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        className="w-3.5 h-3.5 text-[#C9A46A]"
        aria-hidden="true"
      >
        <circle cx="8" cy="8" r="6.25" />
        <path d="M8 4.75V8l2.25 1.25" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span>{duration}</span>
    </span>
  );
}

/* ═══════════════════════════════════════════════════════════════
   FORMAT 01 — RJ KUNAL
   Classic White Horizontal Split: Left Info & Controls | Right Native 9:16 Reel + 2 Stills
   Zero pillarbox sidebars.
   ═══════════════════════════════════════════════════════════════ */
function RJKunalSplitCard({ videoSrc }: { videoSrc: string }) {
  const { openContactModal } = useContactModal();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const ctrl = useCampaignVideoControls(videoRef);

  const companionStills = [
    { src: MEDIA.campaigns.rjKunal.stills[1], alt: 'Harmony Harikesh 31-storey tower exterior context' },
    { src: MEDIA.campaigns.rjKunal.stills[3], alt: 'Harmony Harikesh expansive 4 BHK living room interior' },
  ];

  return (
    <article
      id="rj-kunal"
      data-influencer-card="rj-kunal"
      data-card-format="horizontal-split"
      className="scroll-mt-36 rounded-[1.5rem] bg-white border border-[#E7E2D8] shadow-[0_12px_36px_-20px_rgba(16,24,32,0.14)] hover:border-[#C9A46A]/80 transition-colors duration-300 p-5 sm:p-7 lg:p-9"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        {/* Left Column — Editorial Info & Direct Controls */}
        <div className="lg:col-span-5 flex flex-col">
          <div className="flex items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-[#F4F2EE] border border-[#E8E3D9] text-[11px] font-mono font-semibold text-[#17191B] shrink-0">
                01
              </span>
              <span className="text-[11px] font-mono tracking-[0.18em] uppercase text-[#9E7B42] font-medium truncate">
                What RJ Kunal Said
              </span>
            </div>
            <DurationBadge duration={ctrl.durationLabel} />
          </div>

          <div className="flex items-center gap-3.5 mb-3">
            <span className="relative w-11 h-11 rounded-full overflow-hidden border border-[#DDD5C7] shrink-0 bg-[#101820]">
              <Image
                src={MEDIA.campaigns.rjKunal.hero}
                alt="RJ Kunal at Harmony Harikesh"
                fill
                className="object-cover object-top"
                sizes="44px"
              />
            </span>
            <h3 className="heading-editorial text-3xl sm:text-4xl text-[#101820] leading-[1.12]">
              RJ Kunal
            </h3>
          </div>

          <blockquote className="font-serif italic text-lg sm:text-[1.18rem] text-[#17191B] leading-[1.38] mb-3">
            “Ek Ghar ane Luxury Address Vachche No Difference.”
          </blockquote>

          <p className="text-sm sm:text-[0.94rem] text-[#525A65] font-light leading-relaxed">
            An on-site perspective at {SITE.name} exploring what separates an ordinary residence
            from a true luxury landmark on Science City Road.
          </p>

          <div className="flex flex-wrap items-center gap-2 mt-5">
            {['Creator Reel', '4 BHK Sky Living', 'Science City Road'].map((tag) => (
              <span
                key={tag}
                className="px-3 py-1 rounded-full bg-[#F5F4F1] border border-[#EAE5DC] text-xs font-medium text-[#3B4252]"
              >
                {tag}
              </span>
            ))}
          </div>

          <div className="my-6 border-t border-[#ECE8E0]" />

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={ctrl.togglePlay}
              data-video-toggle="rj-kunal"
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-[11px] font-semibold tracking-[0.14em] uppercase border transition-colors cursor-pointer ${
                ctrl.isPlaying
                  ? 'border-[#C9A46A] bg-[#FBF8F2] text-[#17191B] hover:bg-[#F3EBD9]'
                  : 'border-[#C9A46A] bg-[#C9A46A] text-[#101820] hover:bg-[#B89358]'
              }`}
            >
              <PlayPauseIcon isPlaying={ctrl.isPlaying} />
              <span>{ctrl.isPlaying ? 'Pause Video' : 'Play Video'}</span>
            </button>

            <button
              type="button"
              onClick={ctrl.toggleMute}
              data-video-mute="rj-kunal"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-medium bg-[#F5F4F1] border border-[#E7E2D8] text-[#17191B] hover:border-[#C9A46A] transition-colors cursor-pointer"
            >
              <VolumeIcon isMuted={ctrl.isMuted} />
              <span>{ctrl.isMuted ? 'Unmute' : 'Mute'}</span>
            </button>

            <button
              type="button"
              onClick={ctrl.openFullscreen}
              data-video-fullscreen="rj-kunal"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-medium bg-[#F5F4F1] border border-[#E7E2D8] text-[#17191B] hover:border-[#C9A46A] transition-colors cursor-pointer"
            >
              <ExpandIcon />
              <span>Fullscreen</span>
            </button>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() =>
                openContactModal({ action: 'site_visit', source: 'Influencer Card (RJ Kunal)' })
              }
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-medium bg-white border border-[#E2DDD3] text-[#17191B] hover:border-[#C9A46A] transition-colors cursor-pointer"
            >
              <span>Book a Site Visit</span>
              <span aria-hidden="true" className="text-[#9E7B42]">
                ↗
              </span>
            </button>
            <Link
              href={ROUTES.gallery}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-medium bg-white border border-[#E2DDD3] text-[#17191B] hover:border-[#C9A46A] transition-colors"
            >
              <span>Explore Gallery</span>
              <span aria-hidden="true" className="text-[#9E7B42]">
                →
              </span>
            </Link>
          </div>
        </div>

        {/* Right Column — Native 9:16 Portrait Reel (Zero Black Bars) + 2 Editorial Stills */}
        <div className="lg:col-span-7">
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-stretch">
            <div className="sm:col-span-7 flex justify-center">
              <div className="relative aspect-[9/16] w-full max-w-[310px] rounded-2xl overflow-hidden bg-[#101820] shadow-[0_18px_42px_-16px_rgba(16,24,32,0.32)]">
                <video
                  ref={videoRef}
                  data-campaign-film
                  src={videoSrc}
                  poster={MEDIA.campaigns.rjKunal.hero}
                  controls
                  playsInline
                  preload="metadata"
                  title="RJ Kunal × Harmony Harikesh campaign reel"
                  {...ctrl.videoHandlers}
                  className="w-full h-full object-cover"
                />
                <button
                  type="button"
                  onClick={ctrl.openFullscreen}
                  aria-label="Open RJ Kunal video fullscreen"
                  className="absolute top-3.5 right-3.5 z-20 inline-flex items-center justify-center w-9 h-9 rounded-full bg-[#1C2331]/85 hover:bg-[#101820] text-white border border-white/15 backdrop-blur-md shadow-lg transition-transform hover:scale-105 cursor-pointer"
                >
                  <ExpandIcon className="w-3.5 h-3.5 text-white" />
                </button>
              </div>
            </div>

            <div className="sm:col-span-5 grid grid-cols-2 sm:grid-cols-1 gap-4">
              {companionStills.map((still) => (
                <div
                  key={still.src}
                  className="relative aspect-[4/5] sm:aspect-auto sm:min-h-[240px] rounded-2xl overflow-hidden border border-[#E7E2D8] bg-[#EFEAE0]"
                >
                  <Image
                    src={still.src}
                    alt={still.alt}
                    fill
                    className="object-cover object-center"
                    sizes="(max-width: 640px) 48vw, 240px"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}

/* ═══════════════════════════════════════════════════════════════
   FORMAT 02 — NIDHI
   Reversed Portrait Magazine: Left Native 9:16 Reel | Right Warm Ivory Quote + 3 Stills
   ═══════════════════════════════════════════════════════════════ */
function NidhiPortraitMagazineCard({ videoSrc }: { videoSrc: string }) {
  const { openContactModal } = useContactModal();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const ctrl = useCampaignVideoControls(videoRef);
  const stills = [
    MEDIA.campaigns.nidhi.stills[0],
    MEDIA.campaigns.nidhi.stills[3],
    MEDIA.campaigns.nidhi.stills[7],
  ];

  return (
    <article
      id="nidhi"
      data-influencer-card="nidhi"
      data-card-format="reversed-portrait-magazine"
      className="scroll-mt-36 rounded-[1.5rem] bg-[#FBF9F4] border border-[#E2DACB] shadow-[0_14px_40px_-20px_rgba(16,24,32,0.14)] hover:border-[#C9A46A]/80 transition-colors duration-300 overflow-hidden"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
        {/* Left Column — Native Vertical 9:16 Reel Showcase */}
        <div className="lg:col-span-5 bg-[#EFEAE0]/70 p-6 sm:p-8 flex items-center justify-center border-b lg:border-b-0 lg:border-r border-[#E2DACB]">
          <div className="relative w-full max-w-[300px] aspect-[9/16] rounded-2xl overflow-hidden bg-[#101820] ring-1 ring-black/10 shadow-[0_22px_50px_-16px_rgba(16,24,32,0.35)]">
            <video
              ref={videoRef}
              data-campaign-film
              src={videoSrc}
              poster={MEDIA.campaigns.nidhi.hero}
              controls
              playsInline
              preload="metadata"
              title="Nidhi × Harmony Harikesh residence walkthrough reel"
              {...ctrl.videoHandlers}
              className="w-full h-full object-cover"
            />
            <button
              type="button"
              onClick={ctrl.openFullscreen}
              aria-label="Open Nidhi video fullscreen"
              className="absolute top-3.5 right-3.5 z-20 inline-flex items-center justify-center w-9 h-9 rounded-full bg-[#1C2331]/85 hover:bg-[#101820] text-white border border-white/15 backdrop-blur-md shadow-lg transition-transform hover:scale-105 cursor-pointer"
            >
              <ExpandIcon className="w-3.5 h-3.5 text-white" />
            </button>
          </div>
        </div>

        {/* Right Column — Editorial Quote, Curated Walkthrough Stills & Controls */}
        <div className="lg:col-span-7 p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-6">
          <div>
            <div className="flex items-center justify-between gap-3 mb-5">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-white border border-[#DDD5C7] text-[11px] font-mono font-semibold text-[#17191B]">
                  02
                </span>
                <span className="text-[11px] font-mono tracking-[0.18em] uppercase text-[#9E7B42] font-medium">
                  What Nidhi Said · Portrait Walkthrough
                </span>
              </div>
              <DurationBadge duration={ctrl.durationLabel} />
            </div>

            <div className="flex items-center gap-3.5 mb-5">
              <span className="relative w-12 h-12 rounded-full overflow-hidden border-2 border-[#C9A46A]/60 shrink-0 bg-[#101820]">
                <Image
                  src={MEDIA.campaigns.nidhi.hero}
                  alt="Nidhi at Harmony Harikesh"
                  fill
                  className="object-cover object-top"
                  sizes="48px"
                />
              </span>
              <div>
                <h3 className="heading-editorial text-3xl sm:text-4xl text-[#101820] leading-none">
                  Nidhi
                </h3>
                <p className="text-[10px] font-mono tracking-[0.18em] uppercase text-[#7D766B] mt-1">
                  Official Campaign · Creator 02
                </p>
              </div>
            </div>

            <div className="relative pl-5 border-l-2 border-[#C9A46A] mb-4">
              <blockquote className="font-serif italic text-xl sm:text-2xl text-[#101820] leading-[1.32]">
                “Luxury isn’t measured by the square feet… It’s measured by the life you live,
                every single day.”
              </blockquote>
            </div>

            <p className="text-sm sm:text-[0.94rem] text-[#525A65] font-light leading-relaxed max-w-xl">
              A guided on-site walk through the ready-to-move {SITE.type} residences, expansive
              living spaces, and podium lifestyle amenities.
            </p>

            <div className="mt-6">
              <p className="text-[10px] font-mono tracking-[0.18em] uppercase text-[#7D766B] mb-2.5">
                Walkthrough Moments · Nidhi
              </p>
              <div className="grid grid-cols-3 gap-3">
                {stills.map((src, i) => (
                  <div
                    key={src}
                    className="relative aspect-[16/10] rounded-xl overflow-hidden border border-[#DDD5C7] bg-[#EFEAE0]"
                  >
                    <Image
                      src={src}
                      alt={`Nidhi residence walkthrough frame ${i + 1}`}
                      fill
                      className="object-cover object-center"
                      sizes="(max-width: 1024px) 28vw, 180px"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Controls & Actions */}
          <div className="pt-5 border-t border-[#E4DDD0]">
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={ctrl.togglePlay}
                data-video-toggle="nidhi"
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-[11px] font-semibold tracking-[0.14em] uppercase border transition-colors cursor-pointer ${
                  ctrl.isPlaying
                    ? 'border-[#101820] bg-white text-[#101820] hover:bg-[#EFEAE0]'
                    : 'border-[#101820] bg-[#101820] text-white hover:bg-[#1E2A36]'
                }`}
              >
                <PlayPauseIcon isPlaying={ctrl.isPlaying} />
                <span>{ctrl.isPlaying ? 'Pause Reel' : 'Play Reel'}</span>
              </button>

              <button
                type="button"
                onClick={ctrl.toggleMute}
                data-video-mute="nidhi"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-medium bg-white border border-[#DDD5C7] text-[#17191B] hover:border-[#C9A46A] transition-colors cursor-pointer"
              >
                <VolumeIcon isMuted={ctrl.isMuted} />
                <span>{ctrl.isMuted ? 'Unmute' : 'Mute'}</span>
              </button>

              <button
                type="button"
                onClick={ctrl.openFullscreen}
                data-video-fullscreen="nidhi"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-medium bg-white border border-[#DDD5C7] text-[#17191B] hover:border-[#C9A46A] transition-colors cursor-pointer"
              >
                <ExpandIcon />
                <span>Fullscreen</span>
              </button>

              <Link
                href={ROUTES.residences}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-xs font-medium bg-transparent border border-[#DDD5C7] text-[#17191B] hover:border-[#C9A46A] transition-colors"
              >
                <span>Explore Residences →</span>
              </Link>

              <button
                type="button"
                onClick={() =>
                  openContactModal({ action: 'private_viewing', source: 'Influencer Card (Nidhi)' })
                }
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-xs font-medium text-[#9E7B42] hover:text-[#101820] transition-colors cursor-pointer sm:ml-auto"
              >
                <span>Private Viewing ↗</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}

/* ═══════════════════════════════════════════════════════════════
   FORMAT 03 — DHRUVIK PAREKH
   Dark Navy Architectural Collage: Native 9:16 Portrait Reel (Zero Black Bars) + 3 Labeled Stills
   ═══════════════════════════════════════════════════════════════ */
const DHRUVIK_FRAME_LABELS = ['The Towers', 'The Living Room', 'The Master Suite'] as const;

function DhruvikDarkCinemaCard({ videoSrc }: { videoSrc: string }) {
  const { openContactModal } = useContactModal();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const ctrl = useCampaignVideoControls(videoRef);

  return (
    <article
      id="dhruvik"
      data-influencer-card="dhruvik-parekh"
      data-card-format="dark-architectural-collage"
      className="scroll-mt-36 relative overflow-hidden rounded-[1.5rem] bg-[#101820] text-white border border-[#C9A46A]/30 shadow-[0_24px_60px_-24px_rgba(16,24,32,0.5)] p-5 sm:p-7 lg:p-9"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(50%_45%_at_12%_0%,rgba(201,164,106,0.14),transparent_70%)]"
      />

      <div className="relative z-10 space-y-6">
        {/* Top Editorial Header Row */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-white/10">
          <div className="flex items-center gap-3.5">
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-[#C9A46A]/15 border border-[#C9A46A]/45 text-[11px] font-mono font-semibold text-[#C9A46A] shrink-0">
              03
            </span>
            <span className="relative w-11 h-11 rounded-full overflow-hidden border border-[#C9A46A]/50 shrink-0">
              <Image
                src={MEDIA.campaigns.dhruvik.hero}
                alt="Dhruvik Parekh at Harmony Harikesh"
                fill
                className="object-cover object-top"
                sizes="44px"
              />
            </span>
            <div>
              <span className="block text-[10px] font-mono tracking-[0.2em] uppercase text-[#C9A46A]">
                What Dhruvik Parekh Highlights
              </span>
              <h3 className="heading-editorial text-2xl sm:text-3xl text-white leading-tight">
                Dhruvik Parekh{' '}
                <span className="italic text-[#C9A46A]/90 font-normal">· Skywalk Tour</span>
              </h3>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {['31 Storeys', 'Suspended Skywalk', '4 BHK Sky Living'].map((tag) => (
              <span
                key={tag}
                className="px-3 py-1 rounded-full bg-white/[0.06] border border-white/10 text-[11px] text-white/80"
              >
                {tag}
              </span>
            ))}
            <DurationBadge duration={ctrl.durationLabel} dark />
          </div>
        </div>

        {/* Center Showcase: Native 9:16 Portrait Reel (Zero Black Bars) + 3 Labeled Architectural Stills */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-9 items-center">
          <div className="lg:col-span-5 flex justify-center">
            <div className="relative aspect-[9/16] w-full max-w-[300px] rounded-2xl overflow-hidden bg-[#090D14] border border-white/15 shadow-[0_22px_50px_-16px_rgba(0,0,0,0.65)]">
              <video
                ref={videoRef}
                data-campaign-film
                src={videoSrc}
                poster={MEDIA.campaigns.dhruvik.hero}
                controls
                playsInline
                preload="metadata"
                title="Dhruvik Parekh × Harmony Harikesh skywalk reel"
                {...ctrl.videoHandlers}
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={ctrl.openFullscreen}
                aria-label="Open Dhruvik Parekh video fullscreen"
                className="absolute top-3.5 right-3.5 z-20 inline-flex items-center justify-center w-9 h-9 rounded-full bg-[#101820]/85 hover:bg-[#C9A46A] text-white hover:text-[#101820] border border-white/20 backdrop-blur-md transition-colors cursor-pointer"
              >
                <ExpandIcon className="w-3.5 h-3.5 text-current" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 flex flex-col justify-between gap-6">
            <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-6 space-y-2.5">
              <span className="text-[10px] font-mono tracking-[0.2em] uppercase text-[#C9A46A]">
                Architectural Perspective
              </span>
              <p className="text-sm sm:text-base text-white/85 font-light leading-relaxed">
                An authentic on-site perspective on modern luxury living at {SITE.name} — from the
                31-storey towers and suspended skywalk to the spacious 4 BHK living spaces within.
              </p>
            </div>

            <ul className="grid grid-cols-3 gap-3 sm:gap-4">
              {MEDIA.campaigns.dhruvik.stills.map((src, i) => (
                <li key={src}>
                  <div className="relative aspect-[3/4] rounded-xl overflow-hidden border border-white/10 bg-white/5">
                    <Image
                      src={src}
                      alt={`${DHRUVIK_FRAME_LABELS[i]} — Dhruvik Parekh highlight`}
                      fill
                      className="object-cover object-center"
                      sizes="(max-width: 1024px) 30vw, 200px"
                    />
                  </div>
                  <p className="mt-2 text-[10px] font-mono tracking-[0.16em] uppercase text-white/60">
                    {DHRUVIK_FRAME_LABELS[i]}
                  </p>
                </li>
              ))}
            </ul>

            {/* Dark-Glass Interactive Control Bar */}
            <div className="pt-5 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={ctrl.togglePlay}
                  data-video-toggle="dhruvik-parekh"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-[11px] font-semibold tracking-[0.14em] uppercase bg-[#C9A46A] text-[#101820] hover:bg-[#D8B47A] transition-colors cursor-pointer"
                >
                  <PlayPauseIcon isPlaying={ctrl.isPlaying} />
                  <span>{ctrl.isPlaying ? 'Pause Video' : 'Play Video'}</span>
                </button>

                <button
                  type="button"
                  onClick={ctrl.toggleMute}
                  data-video-mute="dhruvik-parekh"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-medium bg-white/[0.06] border border-white/15 text-white hover:border-[#C9A46A] transition-colors cursor-pointer"
                >
                  <VolumeIcon isMuted={ctrl.isMuted} className="w-3.5 h-3.5 text-[#C9A46A]" />
                  <span>{ctrl.isMuted ? 'Unmute' : 'Mute'}</span>
                </button>

                <button
                  type="button"
                  onClick={ctrl.openFullscreen}
                  data-video-fullscreen="dhruvik-parekh"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-medium bg-white/[0.06] border border-white/15 text-white hover:border-[#C9A46A] transition-colors cursor-pointer"
                >
                  <ExpandIcon className="w-3.5 h-3.5 text-[#C9A46A]" />
                  <span>Fullscreen</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() =>
                  openContactModal({
                    action: 'private_viewing',
                    source: 'Influencer Card (Dhruvik Parekh)',
                  })
                }
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-xs font-medium bg-transparent border border-[#C9A46A]/50 text-[#C9A46A] hover:bg-[#C9A46A] hover:text-[#101820] transition-colors cursor-pointer"
              >
                <span>Book Private Viewing ↗</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}

/**
 * Single authoritative, checksum-deduplicated Influencer Campaign Showcase for `/campaigns`.
 * Every unique creator reel renders strictly ONCE, in its native 9:16 portrait aspect ratio
 * (zero black pillarbox bars) and its own bespoke luxury editorial format:
 *   01 RJ Kunal       — White Horizontal Split (Left Info/Controls | Right Native 9:16 Reel + 2 Stills)
 *   02 Nidhi          — Reversed Portrait Magazine (Left Native 9:16 Reel | Right Quote + 3 Stills)
 *   03 Dhruvik Parekh — Dark Navy Architectural Collage (Native 9:16 Reel + 3 Labeled Stills + Glass Bar)
 */
export default function InfluencerShowcaseSection() {
  return (
    <section
      id="influencers-say"
      aria-labelledby="influencers-say-heading"
      className="section-padding bg-[#F7F4EE] text-[#17191B] border-b border-[#DDD5C7]"
    >
      <div className="content-max">
        {/* Section Heading */}
        <div
          data-reveal
          className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 mb-10 border-b border-[#DDD5C7]"
        >
          <div className="max-w-3xl">
            <span className="eyebrow mb-4">Official Influencer &amp; Blogger Campaigns</span>
            <h2
              id="influencers-say-heading"
              className="heading-editorial text-4xl sm:text-5xl md:text-6xl text-[#17191B] leading-[1.06]"
            >
              What Influencers Say About{' '}
              <span className="italic text-accent-ink">{SITE.name}</span>
            </h2>
          </div>

          <p className="text-sm text-[#5F5A52] font-light leading-relaxed max-w-sm lg:text-right">
            Three unique creator reels — each framed in its native portrait aspect ratio with direct
            Play, Mute, and Fullscreen controls.
          </p>
        </div>

        {/* 3 Unique Checksum-Deduplicated Influencer Formats */}
        <div data-influencer-cards className="space-y-8 lg:space-y-10">
          {UNIQUE_CAMPAIGN_VIDEOS.map((asset) => {
            switch (asset.id) {
              case 'rj-kunal':
                return <RJKunalSplitCard key={asset.checksum} videoSrc={asset.src} />;
              case 'nidhi':
                return <NidhiPortraitMagazineCard key={asset.checksum} videoSrc={asset.src} />;
              case 'dhruvik':
                return <DhruvikDarkCinemaCard key={asset.checksum} videoSrc={asset.src} />;
            }
          })}
        </div>
      </div>
    </section>
  );
}
