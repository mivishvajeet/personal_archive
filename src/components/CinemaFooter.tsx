import React, { useEffect, useRef, useState } from 'react';
import {
  CINEMA_SCENES,
  type CinemaSceneId,
} from '../data/cinemaFooterScenes';

export type CinemaReelId = CinemaSceneId;

interface CinemaFooterProps {
  theme: 'dark' | 'light';
  name: string;
  initialReel?: CinemaReelId;
}

export const CinemaFooter: React.FC<CinemaFooterProps> = ({
  theme: _theme,
  name,
  initialReel = 'prestige',
}) => {
  const [selectedId, setSelectedId] = useState<CinemaSceneId>(initialReel);
  const [inView, setInView] = useState(false);
  const [tabVisible, setTabVisible] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [videoFailed, setVideoFailed] = useState<Record<string, boolean>>({});

  const footerRef = useRef<HTMLElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const activeMeta = CINEMA_SCENES.find((s) => s.id === selectedId) ?? CINEMA_SCENES[0];
  const hasPlayableVideo =
    Boolean(activeMeta.videoSrc) && !videoFailed[activeMeta.id];

  const handleSelectScene = (nextId: CinemaSceneId) => {
    if (nextId === selectedId) return;
    setSelectedId(nextId);
  };

  const handleCycleNext = () => {
    const idx = CINEMA_SCENES.findIndex((s) => s.id === selectedId);
    handleSelectScene(CINEMA_SCENES[(idx + 1) % CINEMA_SCENES.length].id);
  };

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const onVis = () => setTabVisible(!document.hidden);
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  useEffect(() => {
    const el = footerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => setInView(entries.some((entry) => entry.isIntersecting)),
      { threshold: 0.05 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Automatically pause/resume native looping video when offscreen, hidden, or reduced-motion
  useEffect(() => {
    const vid = videoRef.current;
    if (!vid || !hasPlayableVideo) return;
    if (inView && tabVisible && !reducedMotion) {
      vid.play().catch(() => {
        // Autoplay restricted by browser — leave quiet poster frame
      });
    } else {
      vid.pause();
    }
  }, [inView, tabVisible, reducedMotion, hasPlayableVideo, activeMeta.id]);

  return (
    <footer
      ref={footerRef}
      aria-label="Cinema footer"
      className="sticky bottom-0 z-0 w-full overflow-hidden bg-[#050505] text-[#eceae4] select-none"
    >
      {/* Quiet scene-tinted ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-all duration-700"
        style={{
          background: `radial-gradient(ellipse at 50% 60%, ${activeMeta.glow}, transparent 72%)`,
        }}
      />

      <div className="relative z-10 mx-auto flex w-full max-w-[1160px] flex-col items-center px-3 sm:px-8 pt-6 sm:pt-8 pb-0">
        {/* Clean widescreen stage — plays real looping MP4 clips when provided, else pure editorial titleplate */}
        <div
          onClick={handleCycleNext}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              handleCycleNext();
            }
          }}
          aria-label={`Selected film: ${activeMeta.label}. Click to cycle selection.`}
          className="relative flex w-full aspect-[16/9] sm:aspect-[21/9] md:aspect-[2.35/1] max-h-[360px] items-center justify-center overflow-hidden rounded-t-[16px] border-t border-x border-white/10 bg-[#080808] cursor-pointer focus:outline-none focus-visible:ring-1 focus-visible:ring-white/40"
        >
          {hasPlayableVideo ? (
            <video
              key={activeMeta.id}
              ref={videoRef}
              src={activeMeta.videoSrc}
              muted
              loop
              playsInline
              autoPlay={!reducedMotion}
              preload="metadata"
              onError={() =>
                setVideoFailed((prev) => ({ ...prev, [activeMeta.id]: true }))
              }
              className="absolute inset-0 h-full w-full object-cover"
            />
          ) : (
            <div className="relative flex flex-col items-center justify-center px-6 text-center transition-opacity duration-500">
              <p className="font-mono-code text-[10.5px] tracking-[0.18em] text-white/35 tabular-nums">
                {activeMeta.num} · {activeMeta.year}
              </p>
              <h2 className="mt-2 font-serif-editorial text-3xl sm:text-5xl font-normal italic tracking-tight text-white/90 text-balance">
                {activeMeta.label}
              </h2>
            </div>
          )}

          {/* Subtle bottom fade tying into selector bar */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#050505]/80 via-[#050505]/25 to-transparent"
          />
        </div>

        {/* Minimal quiet selector bar strictly below the stage */}
        <div className="flex w-full items-center justify-between gap-3 border-t border-white/[0.08] py-3.5 px-1 font-mono-code text-[10.5px]">
          <nav
            aria-label="Select cinema scene"
            className="flex items-center gap-3.5 sm:gap-6 overflow-x-auto"
          >
            {CINEMA_SCENES.map((scene) => {
              const active = scene.id === selectedId;
              return (
                <button
                  key={scene.id}
                  type="button"
                  onClick={() => handleSelectScene(scene.id)}
                  aria-current={active ? 'true' : undefined}
                  className={`whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-200 focus:outline-none focus-visible:underline ${
                    active
                      ? 'text-white underline underline-offset-4'
                      : 'text-white/40 hover:text-white/80'
                  }`}
                >
                  <span className="tabular-nums">{scene.num}</span>
                  <span className="hidden sm:inline ml-1.5">{scene.label}</span>
                </button>
              );
            })}
          </nav>

          <p className="whitespace-nowrap shrink-0 text-[10px] text-white/35 tabular-nums">
            © {new Date().getFullYear()} {name}
          </p>
        </div>
      </div>
    </footer>
  );
};
