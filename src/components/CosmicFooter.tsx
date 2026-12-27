import React, { useEffect, useRef, useState } from 'react';

interface CosmicFooterProps {
  /** Author name for the quiet copyright colophon. */
  name?: string;
  /** Quiet editorial tagline displayed centered above the author name. */
  tagline?: string;
  /** Unique emoji paired with the tagline. */
  taglineEmoji?: string;
  /** Container max-width class so the quiet colophon aligns with the host page column. */
  maxWidthClass?: string;
  className?: string;
}

interface StarPoint {
  glyph: '.' | '*';
  /** Mobile horizontal percentage (< 640px) */
  mobileX: number;
  /** Desktop horizontal percentage (640px+) */
  x: number;
  /** Vertical percentage (0–100) */
  y: number;
  dur: string;
  delay: string;
  desktopOnly?: boolean;
}

interface CelestialBody {
  id: string;
  glyph: string;
  label: string;
  note: string;
  /** Mobile horizontal percentage (< 640px) */
  mobileX: number;
  /** Desktop full-width horizontal percentage (640px+) */
  x: number;
  y: number;
  anim: 'cosmic-float-a' | 'cosmic-float-b' | 'cosmic-spin-slow';
  dur: string;
  delay: string;
  desktopOnly?: boolean;
}

// Preserves the 4-row constellation rhythm across mobile and expands seamlessly across left, center, and right on desktop
const STAR_FIELD: StarPoint[] = [
  // Outer Left Wing (desktop/tablet)
  { glyph: '*', mobileX: 4, x: 3.5, y: 18, dur: '4.4s', delay: '0.3s', desktopOnly: true },
  { glyph: '.', mobileX: 11, x: 11.5, y: 13, dur: '5.1s', delay: '1.2s', desktopOnly: true },
  { glyph: '.', mobileX: 5, x: 5, y: 41, dur: '4.9s', delay: '0.8s', desktopOnly: true },
  { glyph: '*', mobileX: 4, x: 3.5, y: 64, dur: '4.2s', delay: '1.1s', desktopOnly: true },
  { glyph: '.', mobileX: 12, x: 12.5, y: 62, dur: '5.1s', delay: '0.5s', desktopOnly: true },
  { glyph: '.', mobileX: 4, x: 3.5, y: 86, dur: '4.8s', delay: '0.6s', desktopOnly: true },

  // Row 1 Core — .  *  .  🪐  *  .  *  🌀  *  .
  { glyph: '.', mobileX: 4, x: 17, y: 16, dur: '4.6s', delay: '0.2s' },
  { glyph: '*', mobileX: 12, x: 22.5, y: 16, dur: '3.8s', delay: '0.9s' },
  { glyph: '.', mobileX: 21, x: 28.5, y: 16, dur: '5.1s', delay: '1.4s' },
  { glyph: '*', mobileX: 42, x: 42, y: 16, dur: '4.1s', delay: '0.5s' },
  { glyph: '.', mobileX: 51, x: 49, y: 16, dur: '4.9s', delay: '1.8s' },
  { glyph: '*', mobileX: 61, x: 56, y: 16, dur: '3.9s', delay: '0.7s' },
  { glyph: '*', mobileX: 85, x: 73, y: 16, dur: '4.4s', delay: '1.1s' },
  { glyph: '.', mobileX: 94, x: 80, y: 16, dur: '5.0s', delay: '0.3s' },

  // Row 2 Core — .  *  🌔  *  .  *  .  *  .  🌍  *
  { glyph: '.', mobileX: 7, x: 19, y: 39, dur: '4.8s', delay: '1.3s' },
  { glyph: '*', mobileX: 15, x: 24.5, y: 39, dur: '3.7s', delay: '0.4s' },
  { glyph: '*', mobileX: 35, x: 37.5, y: 39, dur: '4.3s', delay: '1.6s' },
  { glyph: '.', mobileX: 44, x: 44, y: 39, dur: '5.2s', delay: '0.8s' },
  { glyph: '*', mobileX: 54, x: 51, y: 39, dur: '4.0s', delay: '1.9s' },
  { glyph: '.', mobileX: 64, x: 57.5, y: 39, dur: '4.7s', delay: '0.6s' },
  { glyph: '*', mobileX: 74, x: 64.5, y: 39, dur: '3.9s', delay: '1.2s' },
  { glyph: '.', mobileX: 82, x: 71, y: 39, dur: '5.3s', delay: '0.1s' },
  { glyph: '*', mobileX: 96, x: 83.5, y: 39, dur: '4.2s', delay: '1.5s' },

  // Row 3 Core — *  .  *  .  ☄️  *  .  *  🛸  .  *  .
  { glyph: '*', mobileX: 5, x: 18, y: 63, dur: '4.1s', delay: '0.7s' },
  { glyph: '.', mobileX: 14, x: 24, y: 63, dur: '5.0s', delay: '1.5s' },
  { glyph: '*', mobileX: 22, x: 29.5, y: 63, dur: '3.8s', delay: '0.2s' },
  { glyph: '.', mobileX: 30, x: 35.5, y: 63, dur: '4.6s', delay: '1.0s' },
  { glyph: '*', mobileX: 48, x: 48.5, y: 63, dur: '4.4s', delay: '1.7s' },
  { glyph: '.', mobileX: 56, x: 55, y: 63, dur: '5.1s', delay: '0.4s' },
  { glyph: '*', mobileX: 65, x: 61.5, y: 63, dur: '3.9s', delay: '1.3s' },
  { glyph: '.', mobileX: 83, x: 74.5, y: 63, dur: '4.8s', delay: '0.9s' },
  { glyph: '*', mobileX: 90, x: 80.5, y: 63, dur: '4.0s', delay: '1.8s' },
  { glyph: '.', mobileX: 96, x: 85.5, y: 63, dur: '5.2s', delay: '0.5s' },

  // Row 4 Core — .  ☀️  *  .  *  🛰  .  *  ✨  *  .
  { glyph: '.', mobileX: 8, x: 20, y: 86, dur: '4.7s', delay: '1.1s' },
  { glyph: '*', mobileX: 28, x: 33.5, y: 86, dur: '3.9s', delay: '0.6s' },
  { glyph: '.', mobileX: 36, x: 40, y: 86, dur: '5.1s', delay: '1.4s' },
  { glyph: '*', mobileX: 46, x: 46.5, y: 86, dur: '4.2s', delay: '0.3s' },
  { glyph: '.', mobileX: 66, x: 60.5, y: 86, dur: '4.9s', delay: '1.6s' },
  { glyph: '*', mobileX: 74, x: 67, y: 86, dur: '3.8s', delay: '0.8s' },
  { glyph: '*', mobileX: 91, x: 80, y: 86, dur: '4.3s', delay: '1.2s' },
  { glyph: '.', mobileX: 96, x: 85, y: 86, dur: '5.0s', delay: '0.2s' },

  // Outer Right Wing (desktop/tablet)
  { glyph: '.', mobileX: 87, x: 87, y: 14, dur: '4.7s', delay: '1.5s', desktopOnly: true },
  { glyph: '*', mobileX: 96, x: 96.5, y: 18, dur: '4.0s', delay: '0.6s', desktopOnly: true },
  { glyph: '.', mobileX: 94, x: 94, y: 40, dur: '5.0s', delay: '1.0s', desktopOnly: true },
  { glyph: '*', mobileX: 96, x: 96, y: 62, dur: '4.3s', delay: '1.4s', desktopOnly: true },
  { glyph: '.', mobileX: 95, x: 95.5, y: 87, dur: '4.6s', delay: '0.9s', desktopOnly: true },
];

// Core 9 celestial bodies + 4 quiet outer-wing markers (balanced across full width, never cluttered)
const CELESTIAL_BODIES: CelestialBody[] = [
  // Outer Left Wing (desktop/tablet)
  {
    id: 'galaxy',
    glyph: '🌌',
    label: 'Deep field',
    note: 'Light that left long before we started looking',
    mobileX: 7,
    x: 6.5,
    y: 26,
    anim: 'cosmic-float-b',
    dur: '7.0s',
    delay: '0.4s',
    desktopOnly: true,
  },
  {
    id: 'telescope',
    glyph: '🔭',
    label: 'Observatory',
    note: 'Pointed upward on clear nights · 19.1° N',
    mobileX: 10,
    x: 9.5,
    y: 76,
    anim: 'cosmic-float-a',
    dur: '6.6s',
    delay: '1.2s',
    desktopOnly: true,
  },

  // Row 1 Core
  {
    id: 'saturn',
    glyph: '🪐',
    label: 'Saturn',
    note: 'Rings in quiet equilibrium',
    mobileX: 31,
    x: 35,
    y: 16,
    anim: 'cosmic-float-a',
    dur: '5.6s',
    delay: '0s',
  },
  {
    id: 'spiral',
    glyph: '🌀',
    label: 'Spiral nebula',
    note: 'Two hundred billion suns drifting outward',
    mobileX: 73,
    x: 64,
    y: 16,
    anim: 'cosmic-spin-slow',
    dur: '22s',
    delay: '0s',
  },

  // Row 2 Core
  {
    id: 'moon',
    glyph: '🌔',
    label: 'Waxing gibbous',
    note: 'Borrowed sunlight over late nights',
    mobileX: 24,
    x: 30.5,
    y: 39,
    anim: 'cosmic-float-b',
    dur: '6.4s',
    delay: '0.7s',
  },
  {
    id: 'earth',
    glyph: '🌍',
    label: 'Home',
    note: 'A pale blue dot suspended in a sunbeam',
    mobileX: 90,
    x: 77.5,
    y: 39,
    anim: 'cosmic-float-a',
    dur: '6.2s',
    delay: '1.1s',
  },

  // Row 3 Core
  {
    id: 'comet',
    glyph: '☄️',
    label: 'Comet',
    note: 'Passing through once every few decades',
    mobileX: 38,
    x: 42,
    y: 63,
    anim: 'cosmic-float-b',
    dur: '5.2s',
    delay: '0.4s',
  },
  {
    id: 'ufo',
    glyph: '🛸',
    label: 'Signal',
    note: 'Still curious about everything out there',
    mobileX: 74,
    x: 68.5,
    y: 63,
    anim: 'cosmic-float-a',
    dur: '4.9s',
    delay: '1.4s',
  },

  // Row 4 Core
  {
    id: 'sun',
    glyph: '☀️',
    label: 'Sol',
    note: 'Eight minutes old by the time it lands',
    mobileX: 18,
    x: 26.5,
    y: 86,
    anim: 'cosmic-spin-slow',
    dur: '28s',
    delay: '0s',
  },
  {
    id: 'satellite',
    glyph: '🛰',
    label: 'Relay',
    note: 'Keeping watch from low Earth orbit',
    mobileX: 56,
    x: 53.5,
    y: 86,
    anim: 'cosmic-float-b',
    dur: '5.8s',
    delay: '0.9s',
  },
  {
    id: 'sparkles',
    glyph: '✨',
    label: 'Stardust',
    note: 'Small fragments worth keeping',
    mobileX: 83,
    x: 74,
    y: 86,
    anim: 'cosmic-float-a',
    dur: '4.7s',
    delay: '0.3s',
  },

  // Outer Right Wing (desktop/tablet)
  {
    id: 'meteor',
    glyph: '🌠',
    label: 'Perseid',
    note: 'Brief streak across the eastern horizon',
    mobileX: 92,
    x: 92,
    y: 24,
    anim: 'cosmic-float-a',
    dur: '6.8s',
    delay: '0.6s',
    desktopOnly: true,
  },
  {
    id: 'dizzy',
    glyph: '💫',
    label: 'Orbit',
    note: 'Everything returns in its own time',
    mobileX: 90,
    x: 90.5,
    y: 76,
    anim: 'cosmic-float-b',
    dur: '5.5s',
    delay: '1.5s',
    desktopOnly: true,
  },
];

export const CosmicFooter: React.FC<CosmicFooterProps> = ({
  name = 'Vishvajeet Dhawale',
  tagline,
  taglineEmoji,
  maxWidthClass = 'max-w-[48rem]',
  className = '',
}) => {
  const footerRef = useRef<HTMLElement | null>(null);
  const [inViewport, setInViewport] = useState(false);
  const [tabVisible, setTabVisible] = useState(() =>
    typeof document === 'undefined' ? true : !document.hidden
  );
  const [activeBody, setActiveBody] = useState<CelestialBody | null>(null);

  useEffect(() => {
    const onVis = () => setTabVisible(!document.hidden);
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  useEffect(() => {
    const el = footerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setInViewport(true);
      return;
    }
    const obs = new IntersectionObserver(
      ([entry]) => setInViewport(Boolean(entry?.isIntersecting)),
      { rootMargin: '120px 0px' }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const animating = inViewport && tabVisible;

  return (
    <footer
      ref={footerRef}
      aria-label="Cosmic footer"
      className={`relative z-10 w-full overflow-hidden border-t border-dashed border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-primary)] ${
        animating ? '' : 'is-offscreen'
      } ${className}`}
    >
      {/* Subtle wide sky ambient gradient across left, center, and right */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_92%_90%_at_50%_40%,var(--bg-secondary),transparent_84%)] opacity-55"
      />

      {/* Full-width 4-Row Cosmic Starfield Stage spanning left, center, and right of page */}
      <div className="relative z-10 mx-auto w-full max-w-[1440px] px-3 sm:px-6 lg:px-10 pt-9 sm:pt-11">
        <div
          className="relative h-[136px] sm:h-[154px] w-full select-none"
          onMouseLeave={() => setActiveBody(null)}
        >
          {/* Whisper-thin hairline constellation threads connecting left, center, and right wings */}
          <svg
            aria-hidden="true"
            viewBox="0 0 1200 160"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 hidden sm:block h-full w-full text-[var(--border-strong)] opacity-35"
          >
            {/* Left wing constellation triangle */}
            <path
              d="M 78 42 L 138 21 L 204 26 L 114 122 Z"
              fill="none"
              stroke="currentColor"
              strokeWidth="0.75"
              strokeDasharray="2 5"
            />
            {/* Gentle wide orbital arc bridging left and right horizons */}
            <path
              d="M 150 130 Q 600 18 1050 126"
              fill="none"
              stroke="currentColor"
              strokeWidth="0.7"
              strokeDasharray="1 6"
            />
            {/* Right wing constellation triangle */}
            <path
              d="M 960 26 L 1104 38 L 1086 122 Z"
              fill="none"
              stroke="currentColor"
              strokeWidth="0.75"
              strokeDasharray="2 5"
            />
          </svg>

          {/* Twinkling . and * star field spanning edge-to-edge */}
          {STAR_FIELD.map((star, idx) => (
            <span
              key={idx}
              aria-hidden="true"
              style={
                {
                  '--cx-mobile': `${star.mobileX}%`,
                  '--cx-desktop': `${star.x}%`,
                  top: `${star.y}%`,
                  '--star-dur': star.dur,
                  '--star-delay': star.delay,
                } as React.CSSProperties
              }
              className={`cosmic-pos star-twinkle-anim pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 font-mono-code leading-none ${
                star.desktopOnly ? 'hidden sm:inline' : ''
              } ${
                star.glyph === '*'
                  ? 'text-[12px] sm:text-[13.5px] text-[var(--text-muted)]'
                  : 'text-[11px] sm:text-[12px] text-[var(--text-faint)]'
              }`}
            >
              {star.glyph}
            </span>
          ))}

          {/* Interactive celestial objects */}
          {CELESTIAL_BODIES.map((body) => {
            const selected = activeBody?.id === body.id;
            return (
              <button
                key={body.id}
                type="button"
                aria-label={`${body.label} — ${body.note}`}
                onMouseEnter={() => setActiveBody(body)}
                onFocus={() => setActiveBody(body)}
                onBlur={() => setActiveBody(null)}
                onClick={() =>
                  setActiveBody((prev) => (prev?.id === body.id ? null : body))
                }
                style={
                  {
                    '--cx-mobile': `${body.mobileX}%`,
                    '--cx-desktop': `${body.x}%`,
                    top: `${body.y}%`,
                  } as React.CSSProperties
                }
                className={`cosmic-pos group absolute -translate-x-1/2 -translate-y-1/2 ${
                  body.desktopOnly ? 'hidden sm:inline-flex' : 'inline-flex'
                } size-8 sm:size-9 items-center justify-center rounded-full bg-transparent p-0 cursor-pointer touch-manipulation focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]`}
              >
                <span
                  aria-hidden="true"
                  style={
                    {
                      '--cosmic-dur': body.dur,
                      '--cosmic-delay': body.delay,
                    } as React.CSSProperties
                  }
                  className={`${body.anim} inline-block text-[15px] sm:text-[17px] leading-none transition-transform duration-200 group-hover:scale-125 group-active:scale-95 ${
                    selected ? 'scale-125' : ''
                  }`}
                >
                  {body.glyph}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Quiet Colophon centered above author name */}
      <div className={`relative z-10 mx-auto w-full ${maxWidthClass} px-4 sm:px-6 pt-5 pb-8 sm:pb-9`}>
        <div className="flex flex-col items-center text-center gap-2">
          {(activeBody || tagline) && (
            <p
              aria-live="polite"
              className="min-h-[20px] font-mono-code text-[11px] leading-relaxed tracking-[0.02em] text-[var(--text-muted)] transition-opacity duration-200"
            >
              {activeBody ? (
                <span>
                  {activeBody.glyph} {activeBody.label} · {activeBody.note}
                </span>
              ) : (
                <span className="inline-flex items-center justify-center gap-1.5 text-[var(--text-secondary)]">
                  <span>{tagline}</span>
                  {taglineEmoji && (
                    <span aria-hidden="true" className="text-[13px] leading-none">
                      {taglineEmoji}
                    </span>
                  )}
                </span>
              )}
            </p>
          )}
          <p className="font-mono-code text-[10px] text-[var(--text-faint)] tabular-nums">
            © {new Date().getFullYear()} {name}
          </p>
        </div>
      </div>
    </footer>
  );
};
