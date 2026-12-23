import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Maximize2, Pause, Play, Volume2, VolumeX, X } from 'lucide-react';

interface MessiReelProps {
  /** Respects global navbar sound preference when unmuted or expanded */
  soundEnabled?: boolean;
}

function formatClock(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const whole = Math.floor(sec);
  const m = Math.floor(whole / 60);
  const s = whole % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export const MessiReel: React.FC<MessiReelProps> = ({ soundEnabled = true }) => {
  const frameRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const modalVideoRef = useRef<HTMLVideoElement | null>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [progress, setProgress] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(27);
  const [theaterOpen, setTheaterOpen] = useState(false);

  // Pause audio/unmuted playback gracefully if global sound switch turns off
  useEffect(() => {
    if (!soundEnabled) {
      setIsMuted(true);
      if (videoRef.current) videoRef.current.muted = true;
      if (modalVideoRef.current) modalVideoRef.current.muted = true;
    }
  }, [soundEnabled]);

  // Smooth viewport-aware muted autoplay loop (respecting prefers-reduced-motion)
  useEffect(() => {
    const el = frameRef.current;
    const vid = videoRef.current;
    if (!el || !vid || typeof IntersectionObserver === 'undefined') return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    const obs = new IntersectionObserver(
      ([entry]) => {
        if (theaterOpen) return;
        if (entry.isIntersecting) {
          void vid.play().catch(() => {
            // Browser prevented autoplay; poster remains ready for click
          });
        } else {
          vid.pause();
        }
      },
      { threshold: 0.35 }
    );

    obs.observe(el);
    return () => obs.disconnect();
  }, [theaterOpen]);

  // Keep modal theater video synchronized with Escape key capture
  useEffect(() => {
    if (!theaterOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        setTheaterOpen(false);
      } else if (e.key === ' ' && modalVideoRef.current) {
        e.preventDefault();
        const mv = modalVideoRef.current;
        if (mv.paused) void mv.play();
        else mv.pause();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [theaterOpen]);

  const togglePlay = useCallback(() => {
    const vid = videoRef.current;
    if (!vid) return;
    if (vid.paused) {
      void vid.play().catch(() => {});
    } else {
      vid.pause();
    }
  }, []);

  const toggleMute = useCallback(
    (e?: React.MouseEvent) => {
      e?.stopPropagation();
      const vid = videoRef.current;
      if (!vid) return;
      const next = !vid.muted;
      vid.muted = next;
      setIsMuted(next);
      if (!next && vid.paused) {
        void vid.play().catch(() => {});
      }
    },
    []
  );

  const openTheater = useCallback((e?: React.MouseEvent) => {
    e?.stopPropagation();
    const inlineVid = videoRef.current;
    const t = inlineVid?.currentTime ?? 0;
    inlineVid?.pause();
    setTheaterOpen(true);
    window.requestAnimationFrame(() => {
      const mv = modalVideoRef.current;
      if (!mv) return;
      mv.currentTime = t;
      mv.muted = !soundEnabled;
      setIsMuted(!soundEnabled);
      void mv.play().catch(() => {
        mv.muted = true;
        setIsMuted(true);
        void mv.play().catch(() => {});
      });
    });
  }, [soundEnabled]);

  const closeTheater = useCallback(() => {
    const mv = modalVideoRef.current;
    const t = mv?.currentTime ?? 0;
    mv?.pause();
    setTheaterOpen(false);
    window.requestAnimationFrame(() => {
      const inlineVid = videoRef.current;
      if (!inlineVid) return;
      inlineVid.currentTime = t;
      inlineVid.muted = true;
      setIsMuted(true);
      void inlineVid.play().catch(() => {});
    });
  }, []);

  const handleScrub = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    const vid = videoRef.current;
    if (!vid || !Number.isFinite(vid.duration) || vid.duration <= 0) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    vid.currentTime = ratio * vid.duration;
    setProgress(ratio);
    setCurrentTime(vid.currentTime);
  }, []);

  return (
    <figure ref={frameRef} className="w-full space-y-2.5 select-none">
      {/* Subtle archival film frame with Blaugrana hairline top trim */}
      <div className="group relative overflow-hidden rounded-[6px] border border-[var(--border-subtle)] bg-[#0b0b0d] shadow-[0_14px_34px_-18px_rgba(0,0,0,0.42)]">
        {/* Whisper-thin Barcelona tricolor top accent hairline */}
        <div
          aria-hidden="true"
          className="pointer-events-none h-[2px] w-full bg-gradient-to-r from-[#004d98] via-[#a50044] to-[#edbb00] opacity-75"
        />

        {/* 4:3 Cinema Viewport */}
        <div
          role="button"
          tabIndex={0}
          aria-label={isPlaying ? 'Pause Lionel Messi clip' : 'Play Lionel Messi clip'}
          data-cursor={isPlaying ? 'Pause' : 'Play'}
          onClick={togglePlay}
          onDoubleClick={openTheater}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              togglePlay();
            } else if (e.key.toLowerCase() === 'm') {
              e.preventDefault();
              toggleMute();
            } else if (e.key.toLowerCase() === 'f') {
              e.preventDefault();
              openTheater();
            }
          }}
          className="relative aspect-[4/3] w-full cursor-pointer overflow-hidden bg-[#0a0a0c] outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
        >
          <video
            ref={videoRef}
            src="/assets/messi/messi-clip.mp4"
            poster="/assets/messi/messi-poster.jpg"
            playsInline
            loop
            muted={isMuted}
            preload="metadata"
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
            onLoadedMetadata={(e) => {
              const d = e.currentTarget.duration;
              if (Number.isFinite(d) && d > 0) setDuration(d);
            }}
            onTimeUpdate={(e) => {
              const v = e.currentTarget;
              if (Number.isFinite(v.duration) && v.duration > 0) {
                setCurrentTime(v.currentTime);
                setProgress(v.currentTime / v.duration);
              }
            }}
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.015]"
          />

          {/* Subtle archival matte vignette */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/15"
          />

          {/* Center play badge only when paused */}
          <div
            className={`pointer-events-none absolute inset-0 flex items-center justify-center transition-opacity duration-300 ${
              isPlaying ? 'opacity-0' : 'opacity-100'
            }`}
          >
            <span className="inline-flex size-11 items-center justify-center rounded-full border border-white/25 bg-black/55 text-white backdrop-blur-sm">
              <Play className="ml-0.5 size-4 fill-current" aria-hidden="true" />
            </span>
          </div>

          {/* Floating crisp timestamp & sound badge tucked cleanly at bottom-right inside frame */}
          <div className="pointer-events-none absolute inset-x-3 bottom-3 flex items-center justify-between text-[10.5px] font-mono-code text-white/85">
            <span className="tracking-tight opacity-85">Camp Nou · FC Barcelona #10</span>
            <span className="tabular-nums opacity-85">
              {formatClock(currentTime)} / {formatClock(duration)}
            </span>
          </div>

          {/* Flush bottom interactive progress scrub bar */}
          <div
            role="slider"
            aria-label="Seek clip position"
            aria-valuemin={0}
            aria-valuemax={Math.round(duration)}
            aria-valuenow={Math.round(currentTime)}
            tabIndex={-1}
            onPointerDown={handleScrub}
            className="absolute inset-x-0 bottom-0 h-2.5 cursor-pointer flex items-end bg-transparent"
          >
            <div className="h-[2.5px] w-full bg-white/20">
              <div
                className="h-full bg-[#edbb00] transition-[width] duration-100 ease-linear"
                style={{ width: `${(progress * 100).toFixed(2)}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Editorial Unboxed Transport & Attribution Row */}
      <figcaption className="flex items-center justify-between gap-3 pt-0.5 font-mono-code text-[11px] text-[var(--text-muted)]">
        <span className="truncate">Archive clip · Pure instinct</span>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={togglePlay}
            className="inline-flex items-center gap-1 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer whitespace-nowrap"
          >
            {isPlaying ? (
              <>
                <Pause className="size-3" aria-hidden="true" />
                <span>Pause</span>
              </>
            ) : (
              <>
                <Play className="size-3" aria-hidden="true" />
                <span>Play</span>
              </>
            )}
          </button>

          <span aria-hidden="true" className="text-[var(--border-subtle)]">
            ·
          </span>

          <button
            type="button"
            onClick={toggleMute}
            className="inline-flex items-center gap-1 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer whitespace-nowrap"
          >
            {isMuted ? (
              <>
                <VolumeX className="size-3" aria-hidden="true" />
                <span>Sound</span>
              </>
            ) : (
              <>
                <Volume2 className="size-3 text-[var(--accent)]" aria-hidden="true" />
                <span className="text-[var(--text-primary)]">Sound on</span>
              </>
            )}
          </button>

          <span aria-hidden="true" className="text-[var(--border-subtle)]">
            ·
          </span>

          <button
            type="button"
            onClick={openTheater}
            aria-label="Expand clip in theater view"
            className="inline-flex items-center gap-1 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Maximize2 className="size-3" aria-hidden="true" />
            <span>Expand</span>
          </button>
        </div>
      </figcaption>

      {/* Clean Theater Lightbox via Portal */}
      {theaterOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Lionel Messi clip theater view"
            onClick={closeTheater}
            className="fixed inset-0 z-[120] flex items-center justify-center bg-black/88 backdrop-blur-md p-4 sm:p-8"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-3xl overflow-hidden rounded-[8px] border border-white/15 bg-[#09090b] shadow-2xl"
            >
              <div
                aria-hidden="true"
                className="h-[2.5px] w-full bg-gradient-to-r from-[#004d98] via-[#a50044] to-[#edbb00]"
              />
              <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5 text-[11.5px] font-mono-code text-white/75">
                <span>Camp Nou · FC Barcelona #10</span>
                <button
                  type="button"
                  onClick={closeTheater}
                  aria-label="Close theater view"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-full text-white/70 hover:bg-white/10 hover:text-white cursor-pointer"
                >
                  <X className="size-4" aria-hidden="true" />
                </button>
              </div>
              <video
                ref={modalVideoRef}
                src="/assets/messi/messi-clip.mp4"
                poster="/assets/messi/messi-poster.jpg"
                controls
                playsInline
                loop
                muted={isMuted}
                className="aspect-[4/3] w-full bg-black object-contain"
              />
            </div>
          </div>,
          document.body
        )}
    </figure>
  );
};
