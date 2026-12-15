import React, { useState, useEffect, useRef } from 'react';

interface ScrollCatCompanionProps {
  activeSection: string;
  theme: 'dark' | 'light';
}

const SECTION_THOUGHTS: Record<string, string> = {
  hello: 'Making yourself comfortable...',
  about: 'Chai is almost always a good idea...',
  curiosities: 'Cinema, music, football & rainy evenings...',
  making: 'Airlytics, MahaLens & weekend experiments...',
  notes: 'Reading unfinished thoughts...',
  questions: 'Collecting a few honest answers...',
  closing: 'Say hello before the footer meadow ✦',
};

export const ScrollCatCompanion: React.FC<ScrollCatCompanionProps> = ({
  activeSection,
  theme,
}) => {
  const [scrollProgress, setScrollProgress] = useState(0);
  const [isScrolling, setIsScrolling] = useState(false);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [nearFooter, setNearFooter] = useState(false);
  const [hovered, setHovered] = useState(false);

  const lastScrollY = useRef(0);
  const scrollTimeout = useRef<number | null>(null);

  useEffect(() => {
    const handleScroll = () => {
      const currentY = window.scrollY;
      const maxScroll =
        document.documentElement.scrollHeight - window.innerHeight;
      const progress = maxScroll > 0 ? Math.min(1, Math.max(0, currentY / maxScroll)) : 0;

      // Determine walking direction from scroll delta
      const delta = currentY - lastScrollY.current;
      if (Math.abs(delta) > 1.5) {
        setDirection(delta > 0 ? 1 : -1);
        setIsScrolling(true);
      }
      lastScrollY.current = currentY;

      setScrollProgress(progress);
      // Fade into the footer meadow when the user reaches the bottom 92% of the page
      setNearFooter(progress > 0.91);

      if (scrollTimeout.current) {
        window.clearTimeout(scrollTimeout.current);
      }
      scrollTimeout.current = window.setTimeout(() => {
        setIsScrolling(false);
      }, 180);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (scrollTimeout.current) window.clearTimeout(scrollTimeout.current);
    };
  }, []);

  // Map scrollProgress (0..0.91) to horizontal viewport position (6%..88%)
  const leftPercent = 6 + Math.min(scrollProgress / 0.91, 1) * 82;
  const thought = SECTION_THOUGHTS[activeSection] || 'Strolling through data...';

  return (
    <div
      className={`no-print fixed inset-x-0 bottom-0 z-30 pointer-events-none transition-opacity duration-500 ${
        nearFooter ? 'opacity-0 translate-y-3' : 'opacity-100 translate-y-0'
      }`}
      aria-hidden="true"
    >
      {/* Whisper-thin Scroll Horizon Progress Rail at the very bottom of the viewport */}
      <div className="relative w-full h-[2px] bg-slate-900/[0.06] dark:bg-white/[0.06]">
        <div
          className="h-full bg-gradient-to-r from-teal-500/50 via-teal-400 to-amber-400 transition-all duration-150"
          style={{ width: `${ leftPercent }%` }}
        />
      </div>

      {/* Scroll-Walking Cat Positioned Along the Bottom Rail */}
      <div
        style={{
          left: `${leftPercent}%`,
          transition: 'left 90ms linear',
        }}
        className="absolute bottom-[1px] -translate-x-1/2 pointer-events-auto"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        {/* Subtle Contextual Thought Bubble on Hover or While Actively Scrolling */}
        <div
          className={`absolute bottom-9 left-1/2 -translate-x-1/2 px-2.5 py-1 rounded-md bg-slate-900/90 dark:bg-[#111826]/95 border border-teal-500/30 font-mono-code text-[10px] text-teal-300 whitespace-nowrap shadow-md transition-all duration-300 ${
            hovered || isScrolling
              ? 'opacity-100 translate-y-0 scale-100'
              : 'opacity-0 translate-y-1 scale-95 pointer-events-none'
          }`}
        >
          {hovered ? 'prrr... scroll to walk with me ✦' : thought}
        </div>

        {/* Mini Quadruped Cat SVG that walks as you scroll */}
        <svg
          width="48"
          height="34"
          viewBox="-28 -36 58 40"
          className="overflow-visible drop-shadow-sm cursor-pointer"
        >
          <g transform={`scale(${direction}, 1)`}>
            {/* Far-Side Legs */}
            <g
              className={isScrolling ? 'footer-cat-leg-b' : ''}
              style={{ transformOrigin: '-10px -11px' }}
            >
              <path
                d="M-10,-11 L-12,-5 L-10,0"
                fill="none"
                stroke="#0F172A"
                strokeWidth="3"
                strokeLinecap="round"
              />
            </g>
            <g
              className={isScrolling ? 'footer-cat-leg-a' : ''}
              style={{ transformOrigin: '9px -11px' }}
            >
              <path
                d="M9,-11 L10,-5 L11.5,0"
                fill="none"
                stroke="#0F172A"
                strokeWidth="2.8"
                strokeLinecap="round"
              />
            </g>

            {/* Body, Tail & Head */}
            <g
              className={
                isScrolling ? 'footer-cat-body-walking' : 'footer-cat-body'
              }
              style={{ transformOrigin: '0px -13px' }}
            >
              {/* Tail */}
              <g
                className={
                  isScrolling ? 'footer-cat-tail-walking' : 'footer-cat-tail'
                }
                style={{ transformOrigin: '-12px -14px' }}
              >
                <path
                  d="M-11,-14 C-19,-16 -23,-25 -19,-30 C-17,-33 -13,-31 -14,-27"
                  fill="none"
                  stroke={theme === 'dark' ? '#1E293B' : '#1E293B'}
                  strokeWidth="3.4"
                  strokeLinecap="round"
                />
                <path
                  d="M-12,-14.5 C-18,-17 -21,-24 -18,-29"
                  fill="none"
                  stroke={theme === 'dark' ? '#2DD4BF' : '#0D9488'}
                  strokeWidth="1"
                  strokeLinecap="round"
                />
              </g>

              {/* Torso */}
              <path
                d="M-13,-11 C-14,-17 -8,-18 0,-18 C6,-17 11,-18 13,-12 C14,-9 11,-8 7,-8 L-9,-8 C-11,-8 -13,-9 -13,-11 Z"
                fill="#1E293B"
              />
              {/* Spine Highlight */}
              <path
                d="M-11,-16 C-5,-18 4,-17.5 11,-15"
                fill="none"
                stroke={theme === 'dark' ? '#F59E0B' : '#EA580C'}
                strokeWidth="1.1"
                strokeLinecap="round"
              />

              {/* Collar */}
              <path
                d="M9.5,-16 L12,-10"
                stroke="#2DD4BF"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
              <circle cx="12.5" cy="-9.5" r="1.3" fill="#F59E0B" />

              {/* Head */}
              <g
                className={isScrolling ? 'footer-cat-head-walking' : ''}
                style={{ transformOrigin: '12px -15px' }}
              >
                <path
                  d="M9,-17 C9,-22 13,-23.5 17,-22.5 C20,-22 22,-19 22,-16 C22,-13.5 19,-12 15,-12 C11.5,-12 9,-14 9,-17 Z"
                  fill="#1E293B"
                />
                <polygon points="10.5,-21 12,-27.5 15.5,-22" fill="#0F172A" />
                <polygon points="14,-22 18,-28.5 19.5,-21" fill="#1E293B" />
                <polygon
                  points="15,-22 17.5,-26.5 18.6,-21.5"
                  fill="#F59E0B"
                  opacity="0.8"
                />
                <circle cx="18.5" cy="-17.5" r="1.2" fill="#2DD4BF" />
              </g>
            </g>

            {/* Near-Side Legs */}
            <g
              className={isScrolling ? 'footer-cat-leg-a' : ''}
              style={{ transformOrigin: '-8px -10px' }}
            >
              <path
                d="M-8,-10 L-10.5,-4.5 L-7.5,0"
                fill="none"
                stroke="#1E293B"
                strokeWidth="3.2"
                strokeLinecap="round"
              />
            </g>
            <g
              className={isScrolling ? 'footer-cat-leg-b' : ''}
              style={{ transformOrigin: '10.5px -10px' }}
            >
              <path
                d="M10.5,-10 L11.5,-4.5 L13,0"
                fill="none"
                stroke="#1E293B"
                strokeWidth="3"
                strokeLinecap="round"
              />
            </g>
          </g>
        </svg>
      </div>
    </div>
  );
};
