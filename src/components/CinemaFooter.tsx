import React, { useEffect, useRef, useState } from 'react';

export type CinemaReelId = 'prestige' | 'ford' | 'batman' | 'dune';

interface CinemaFooterProps {
  theme?: 'dark' | 'light';
  name?: string;
  initialReel?: CinemaReelId;
}

const REEL_SRC = '/cinema/year-of-cinema-reel.mp4';
const POSTER_SRC = '/cinema/year-of-cinema-poster.jpg';

export const CinemaFooter: React.FC<CinemaFooterProps> = () => {
  const footerRef = useRef<HTMLElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const [inViewport, setInViewport] = useState(true);
  const [tabVisible, setTabVisible] = useState(() =>
    typeof document === 'undefined' ? true : !document.hidden
  );
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window === 'undefined' || !window.matchMedia
      ? false
      : window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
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
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver(
      ([entry]) => setInViewport(entry.isIntersecting),
      { rootMargin: '180px 0px' }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;
    if (inViewport && tabVisible && !reducedMotion) {
      vid.play().catch(() => {
        // Leave crisp poster visible if autoplay is restricted
      });
    } else {
      vid.pause();
    }
  }, [inViewport, tabVisible, reducedMotion]);

  return (
    <footer
      ref={footerRef}
      aria-label="Cinema footer"
      className="relative md:sticky md:bottom-0 z-0 w-full overflow-hidden bg-[#000000] select-none"
      style={{
        height: 'min(calc(100vw * 1038 / 1920), 82svh)',
        minHeight: '260px',
      }}
    >
      <video
        ref={videoRef}
        src={REEL_SRC}
        poster={POSTER_SRC}
        muted
        loop
        playsInline
        autoPlay={!reducedMotion}
        preload="auto"
        aria-hidden="true"
        className="block h-full w-full object-cover object-center"
      />
    </footer>
  );
};
