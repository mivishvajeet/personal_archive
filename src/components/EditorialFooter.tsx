import React, { useEffect, useRef, useState } from 'react';
import { ArrowUp, ArrowUpRight, Check, Copy } from 'lucide-react';
import { RotatingEarthCanvas } from './RotatingEarthCanvas';

interface EditorialFooterProps {
  personal: {
    name: string;
    location: string;
    email: string;
    github: string;
    linkedin: string;
  };
  theme: 'dark' | 'light';
  minimal?: boolean;
}

interface FooterStar {
  left: string;
  top: string;
  size: number;
  kind: 'sparkle' | 'dot';
  dur: string;
  delay: string;
}

interface IsroSatellite {
  name: string;
  orbit: string;
}

const QUOTE_WORDS = [
  'The',
  'soul',
  'becomes',
  'dyed',
  'with',
  'the',
  'color',
  'of',
  'its',
  'thoughts.',
];

// Subtle, evenly spaced twinkling stars across the overall footer (both dark & light themes)
const FOOTER_STARS: FooterStar[] = [
  { left: '6%', top: '10%', size: 8, kind: 'sparkle', dur: '4.4s', delay: '0.2s' },
  { left: '15%', top: '30%', size: 2.5, kind: 'dot', dur: '3.8s', delay: '1.1s' },
  { left: '10%', top: '54%', size: 7, kind: 'sparkle', dur: '5.0s', delay: '0.7s' },
  { left: '22%', top: '16%', size: 2.5, kind: 'dot', dur: '4.2s', delay: '1.8s' },
  { left: '28%', top: '46%', size: 2, kind: 'dot', dur: '3.6s', delay: '0.4s' },
  { left: '37%', top: '9%', size: 6.5, kind: 'sparkle', dur: '4.7s', delay: '1.4s' },
  { left: '64%', top: '10%', size: 7, kind: 'sparkle', dur: '4.9s', delay: '0.5s' },
  { left: '74%', top: '22%', size: 2.5, kind: 'dot', dur: '3.9s', delay: '1.6s' },
  { left: '84%', top: '13%', size: 8, kind: 'sparkle', dur: '4.3s', delay: '0.9s' },
  { left: '92%', top: '33%', size: 2.5, kind: 'dot', dur: '4.6s', delay: '0.3s' },
  { left: '89%', top: '52%', size: 7, kind: 'sparkle', dur: '5.1s', delay: '1.2s' },
  { left: '72%', top: '48%', size: 2, kind: 'dot', dur: '4.1s', delay: '0.8s' },
  { left: '17%', top: '68%', size: 2.5, kind: 'dot', dur: '3.7s', delay: '1.5s' },
  { left: '83%', top: '66%', size: 2.5, kind: 'dot', dur: '4.5s', delay: '0.6s' },
];

const ISRO_SATELLITES: IsroSatellite[] = [
  { name: 'Cartosat-3', orbit: 'LEO · 505 km' },
  { name: 'NISAR', orbit: 'LEO · 747 km' },
  { name: 'Resourcesat-2A', orbit: 'SSO · 817 km' },
  { name: 'Oceansat-3', orbit: 'SSO · 742 km' },
];

export const EditorialFooter: React.FC<EditorialFooterProps> = ({
  personal,
  theme,
  minimal = false,
}) => {
  const footerRef = useRef<HTMLElement | null>(null);
  const orbitSvgRef = useRef<SVGSVGElement | null>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [inViewport, setInViewport] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [satHovered, setSatHovered] = useState(false);
  const [satIndex, setSatIndex] = useState(0);

  useEffect(() => {
    setReducedMotion(window.matchMedia('(prefers-reduced-motion: reduce)').matches);

    const el = footerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setIsVisible(true);
      return;
    }

    const revealObs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          revealObs.disconnect();
        }
      },
      { threshold: 0.1 }
    );
    revealObs.observe(el);

    const activeObs = new IntersectionObserver(
      ([entry]) => setInViewport(entry.isIntersecting),
      { rootMargin: '160px 0px' }
    );
    activeObs.observe(el);

    return () => {
      revealObs.disconnect();
      activeObs.disconnect();
    };
  }, []);

  const handleSatEnter = () => {
    setSatHovered(true);
    try {
      orbitSvgRef.current?.pauseAnimations();
    } catch {
      // Ignore if SVG SMIL animation control is unavailable
    }
  };

  const handleSatLeave = () => {
    setSatHovered(false);
    try {
      orbitSvgRef.current?.unpauseAnimations();
    } catch {
      // Ignore if SVG SMIL animation control is unavailable
    }
  };

  const handleSatCycle = () => {
    setSatIndex((prev) => (prev + 1) % ISRO_SATELLITES.length);
  };

  const playCopyChime = () => {
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const now = ctx.currentTime;

      const playTone = (freq: number, start: number, duration: number, peakGain: number) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.exponentialRampToValueAtTime(peakGain, start + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + duration + 0.02);
      };

      // Crisp two-note soft confirmation chime (A5 -> E6)
      playTone(880, now, 0.11, 0.09);
      playTone(1318.5, now + 0.065, 0.16, 0.08);

      window.setTimeout(() => {
        ctx.close().catch(() => {});
      }, 400);
    } catch {
      // Ignore if audio playback is blocked or unsupported
    }
  };

  const handleCopyEmail = () => {
    navigator.clipboard.writeText(personal.email);
    playCopyChime();
    setCopiedEmail(true);
    window.setTimeout(() => setCopiedEmail(false), 2000);
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const activeSat = ISRO_SATELLITES[satIndex];
  const isDark = theme === 'dark';
  const satStroke = isDark ? '#e5e7eb' : '#18181b';
  const satMetalLight = isDark ? '#d4d4d8' : '#e4e4e7';
  const satMetalDark = isDark ? '#71717a' : '#a1a1aa';
  const satCellGrid = isDark ? 'rgba(147, 197, 253, 0.5)' : 'rgba(219, 234, 254, 0.72)';
  const starColorClass = isDark ? 'text-amber-200/80' : 'text-[#1447e6]/45';
  const dotColorClass = isDark ? 'bg-zinc-200/70' : 'bg-zinc-500/45';

  return (
    <footer
      ref={footerRef}
      id="contact"
      data-visible={isVisible ? 'true' : 'false'}
      className={`relative z-10 w-full overflow-hidden border-t border-dashed border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-primary)] ${
        inViewport ? '' : 'is-offscreen'
      }`}
      aria-label="Site footer"
    >
      {/* Tasteful twinkling sparkle stars across the overall footer (both dark & light themes) */}
      <div
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden select-none"
        aria-hidden="true"
      >
        {FOOTER_STARS.map((star, idx) =>
          star.kind === 'sparkle' ? (
            <svg
              key={idx}
              width={star.size}
              height={star.size}
              viewBox="0 0 12 12"
              fill="currentColor"
              className={`star-twinkle-anim absolute ${starColorClass}`}
              style={
                {
                  left: star.left,
                  top: star.top,
                  '--star-dur': star.dur,
                  '--star-delay': star.delay,
                } as React.CSSProperties
              }
            >
              <path d="M6 0L7.1 4.9L12 6L7.1 7.1L6 12L4.9 7.1L0 6L4.9 4.9L6 0Z" />
            </svg>
          ) : (
            <span
              key={idx}
              className={`star-twinkle-anim absolute rounded-full ${dotColorClass}`}
              style={
                {
                  left: star.left,
                  top: star.top,
                  width: `${star.size}px`,
                  height: `${star.size}px`,
                  '--star-dur': star.dur,
                  '--star-delay': star.delay,
                } as React.CSSProperties
              }
            />
          )
        )}
      </div>

      {/* Centered Colophon Stack (full on landing page, name-only on case study) */}
      {minimal ? (
        <div className="ak-footer-stack relative z-10 mx-auto flex max-w-[48rem] flex-col items-center px-6 pt-10 pb-2 sm:pt-12">
          <p
            className="ak-footer-item font-serif-editorial italic text-xl leading-snug text-[var(--text-primary)]"
            style={{ '--item-delay': '80ms' } as React.CSSProperties}
          >
            {personal.name}
          </p>
          <p
            className="ak-footer-item mt-1.5 font-mono-code text-[10.5px] tracking-[0.06em] text-[var(--text-faint)]"
            style={{ '--item-delay': '180ms' } as React.CSSProperties}
          >
            © {new Date().getFullYear()} {personal.name}
          </p>
        </div>
      ) : (
        <div className="ak-footer-stack relative z-10 mx-auto flex max-w-[48rem] flex-col items-center px-6 pt-12 pb-2 sm:pt-14">
          <figure className="max-w-sm text-center">
            <blockquote className="text-balance font-serif-editorial text-2xl italic leading-snug text-[var(--text-primary)]">
              <p>
                {QUOTE_WORDS.map((word, idx) => (
                  <React.Fragment key={idx}>
                    <span
                      className="ak-quote-word inline-block"
                      style={{ '--word-delay': `${idx * 65}ms` } as React.CSSProperties}
                    >
                      {word}
                    </span>
                    {idx < QUOTE_WORDS.length - 1 ? ' ' : ''}
                  </React.Fragment>
                ))}
              </p>
            </blockquote>
            <figcaption
              className="ak-footer-item mt-3 font-mono-code text-[10px] tracking-[0.14em] text-[var(--accent)]"
              style={{ '--item-delay': '120ms' } as React.CSSProperties}
            >
              Marcus Aurelius
            </figcaption>
          </figure>

          {/* Personal Sign-Off Line */}
          <p
            className="ak-footer-item mt-5 inline-flex items-center justify-center gap-1.5 text-center font-mono-code text-[11px] leading-relaxed tracking-[0.04em] text-[var(--text-muted)]"
            style={{ '--item-delay': '220ms' } as React.CSSProperties}
          >
            <span>Made with curiosity.</span>
            <span className="text-xs leading-none" aria-hidden="true">✨</span>
          </p>

          {/* Away From The Keyboard Note with Crisp Standard SVG */}
          <div
            className="ak-footer-item mt-3 flex flex-col items-center gap-0.5 text-center font-mono-code text-[11px] leading-relaxed"
            style={{ '--item-delay': '280ms' } as React.CSSProperties}
          >
            <p className="inline-flex items-center justify-center gap-1.5 text-[var(--text-secondary)]">
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="text-[var(--accent)] shrink-0"
                aria-hidden="true"
              >
                <path d="M10 2v2" />
                <path d="M14 2v2" />
                <path d="M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1" />
                <path d="M6 2v2" />
              </svg>
              <span>Away from the keyboard</span>
            </p>
            <p className="text-[10.5px] text-[var(--text-muted)]">
              Leave a message, I will reply.
            </p>
          </div>

          {/* Compact Utility & Social Row */}
          <div
            className="ak-footer-item no-print mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs text-[var(--text-secondary)]"
            style={{ '--item-delay': '340ms' } as React.CSSProperties}
          >
            <a
              href={personal.github}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-1 py-1 font-mono-code text-xs hover:text-[var(--accent)] transition-colors"
            >
              <span>GitHub</span>
              <ArrowUpRight className="w-3 h-3 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
            </a>
            <a
              href={personal.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-1 py-1 font-mono-code text-xs hover:text-[var(--accent)] transition-colors"
            >
              <span>LinkedIn</span>
              <ArrowUpRight className="w-3 h-3 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
            </a>
            <button
              type="button"
              onClick={handleCopyEmail}
              className="inline-flex items-center gap-1 py-1 font-mono-code text-xs hover:text-[var(--accent)] transition-colors cursor-pointer"
            >
              {copiedEmail ? (
                <>
                  <Check className="w-3 h-3 text-[var(--accent-mint)]" aria-hidden="true" />
                  <span className="text-[var(--accent-mint)]">Email copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3 h-3" aria-hidden="true" />
                  <span>{personal.email}</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={scrollToTop}
              aria-label="Scroll back to top"
              className="inline-flex items-center gap-1 min-h-[30px] px-2.5 rounded-[4px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors cursor-pointer"
            >
              <ArrowUp className="w-3 h-3" aria-hidden="true" />
              <span className="font-mono-code text-[11px]">Top</span>
            </button>
          </div>

          <p
            className="ak-footer-item mt-3 font-mono-code text-[10px] text-[var(--text-faint)]"
            style={{ '--item-delay': '420ms' } as React.CSSProperties}
          >
            © {new Date().getFullYear()} {personal.name}
          </p>
        </div>
      )}

      {/* Exact akoder.xyz Bayer-Dithered 3D Rotating Earth + Concentric ISRO Satellite Orbit (unified 1000×330 stage) */}
      <div
        className="ak-horizon-stage relative z-10 mx-auto mt-4 w-full max-w-[1060px] aspect-[1000/330] overflow-visible select-none"
        onPointerMove={(e) => {
          if (e.pointerType === 'touch') return;
          const target = e.currentTarget;
          const rect = target.getBoundingClientRect();
          const ax = (e.clientX - rect.left) / rect.width - 0.5;
          const ay = (e.clientY - rect.top) / rect.height - 0.5;
          target.style.setProperty('--earth-x', `${(14 * ax).toFixed(2)}px`);
          target.style.setProperty('--earth-y', `${(7 * ay).toFixed(2)}px`);
          target.style.setProperty('--earth-r', `${(1.0 * ax).toFixed(2)}deg`);
        }}
        onPointerLeave={(e) => {
          const target = e.currentTarget;
          target.style.setProperty('--earth-x', '0px');
          target.style.setProperty('--earth-y', '0px');
          target.style.setProperty('--earth-r', '0deg');
        }}
      >
        {/* ISRO Satellite Hover Badge */}
        <div
          role="status"
          aria-live="polite"
          className={`pointer-events-none absolute -top-2 sm:top-0 left-1/2 -translate-x-1/2 z-30 inline-flex items-center gap-1.5 whitespace-nowrap rounded-[6px] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 py-1 font-mono-code text-[10px] text-[var(--text-primary)] shadow-md transition-all duration-200 ${
            satHovered
              ? 'opacity-100 translate-y-0'
              : 'opacity-0 translate-y-1'
          }`}
        >
          <span className="font-medium text-[var(--accent)]">ISRO</span>
          <span className="text-[var(--text-faint)]" aria-hidden="true">·</span>
          <span>{activeSat.name}</span>
          <span className="text-[var(--text-muted)]">({activeSat.orbit})</span>
        </div>

        {/* Exact Concentric Orbital Track (center=(500,790.87), R_orbit=742 vs R_earth=680 => constant 62-unit clearance everywhere) */}
        <svg
          ref={orbitSvgRef}
          viewBox="0 0 1000 330"
          fill="none"
          className="pointer-events-none absolute inset-0 z-20 h-full w-full overflow-visible"
        >
          <defs>
            {/* Glowing orbital telemetry stream gradient */}
            <linearGradient id="orbit-telemetry-grad" x1="0%" y1="50%" x2="100%" y2="50%">
              <stop offset="0%" stopColor={isDark ? '#34d399' : '#059669'} stopOpacity="0" />
              <stop offset="28%" stopColor={isDark ? '#34d399' : '#1447e6'} stopOpacity="0.85" />
              <stop offset="50%" stopColor={isDark ? '#f0a542' : '#1447e6'} stopOpacity="0.95" />
              <stop offset="72%" stopColor={isDark ? '#34d399' : '#059669'} stopOpacity="0.85" />
              <stop offset="100%" stopColor={isDark ? '#34d399' : '#059669'} stopOpacity="0" />
            </linearGradient>

            {/* Tapered wake trail behind the moving spacecraft */}
            <linearGradient id="sat-wake-grad" x1="0%" y1="50%" x2="100%" y2="50%">
              <stop offset="0%" stopColor={isDark ? '#34d399' : '#1447e6'} stopOpacity="0" />
              <stop offset="55%" stopColor={isDark ? '#34d399' : '#1447e6'} stopOpacity="0.45" />
              <stop offset="100%" stopColor={isDark ? '#fbbf24' : '#059669'} stopOpacity="0.9" />
            </linearGradient>

            {/* Realistic metallic photovoltaic solar array gradient */}
            <linearGradient id="solar-array-grad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor={isDark ? '#1e3a8a' : '#2563eb'} />
              <stop offset="52%" stopColor={isDark ? '#172554' : '#1d4ed8'} />
              <stop offset="100%" stopColor={isDark ? '#0f172a' : '#1e3a8a'} />
            </linearGradient>

            {/* Gold Kapton MLI thermal blanket shading for spacecraft bus */}
            <linearGradient id="mli-gold-grad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fde68a" />
              <stop offset="48%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#92400e" />
            </linearGradient>
          </defs>

          {/* True circular arc concentric with the Earth sphere — never touches Earth on desktop or mobile */}
          <path
            id="earth-orbit-arc"
            d="M 36 211.9 A 742 742 0 0 1 964 211.9"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeDasharray="5 7"
            className={`transition-opacity duration-300 ${
              satHovered ? 'text-[var(--text-muted)] opacity-60' : 'text-[var(--text-faint)] opacity-35'
            }`}
          />

          {/* Flowing orbital telemetry stream revealed on spacecraft hover */}
          <path
            d="M 36 211.9 A 742 742 0 0 1 964 211.9"
            stroke="url(#orbit-telemetry-grad)"
            strokeWidth="2"
            strokeLinecap="round"
            strokeDasharray="11 15"
            className={`telemetry-flow-anim transition-opacity duration-300 ${
              satHovered ? 'opacity-90' : 'opacity-0'
            }`}
          />

          <g
            transform={reducedMotion ? 'translate(500, 48.9)' : undefined}
            role="button"
            tabIndex={0}
            aria-label={`ISRO ${activeSat.name} satellite (${activeSat.orbit}). Click to cycle ISRO satellites.`}
            onMouseEnter={handleSatEnter}
            onMouseLeave={handleSatLeave}
            onFocus={handleSatEnter}
            onBlur={handleSatLeave}
            onClick={handleSatCycle}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleSatCycle();
              }
            }}
            className="pointer-events-auto cursor-pointer drop-shadow-[0_4px_12px_rgba(0,0,0,0.45)] focus:outline-none"
          >
            <title>{`ISRO · ${activeSat.name} (${activeSat.orbit})`}</title>
            {!reducedMotion && (
              <>
                <animateMotion
                  dur="26s"
                  repeatCount="indefinite"
                  rotate="auto"
                >
                  <mpath href="#earth-orbit-arc" />
                </animateMotion>
                <animate
                  attributeName="opacity"
                  values="0;1;1;1;0"
                  keyTimes="0;0.08;0.5;0.92;1"
                  dur="26s"
                  repeatCount="indefinite"
                />
              </>
            )}

            {/* Generous transparent hit target for effortless hovering */}
            <circle cx="0" cy="0" r="46" fill="transparent" />

            {/* Subtle tapered telemetry contrail + downlink signal waves on hover */}
            <g
              className={`pointer-events-none transition-opacity duration-300 ${
                satHovered ? 'opacity-100' : 'opacity-0'
              }`}
              aria-hidden="true"
            >
              <path
                d="M -112 -1.4 L -44 -3.6 L -44 3.2 L -112 1.4 Z"
                fill="url(#sat-wake-grad)"
                opacity="0.38"
              />
              <line
                x1="-106"
                y1="0"
                x2="-44"
                y2="0"
                stroke="url(#sat-wake-grad)"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeDasharray="4 4"
              />
              <circle cx="-54" cy="0" r="1.8" fill={isDark ? '#fbbf24' : '#1447e6'} opacity="0.9" />
              <circle cx="-70" cy="0" r="1.4" fill={isDark ? '#34d399' : '#059669'} opacity="0.68" />
              <circle cx="-86" cy="0" r="1.05" fill={isDark ? '#34d399' : '#059669'} opacity="0.42" />

              {/* Downlink telemetry wave arcs radiating from the parabolic dish toward Earth */}
              <path
                d="M -6 22 C -2 26 2 26 6 22"
                stroke={isDark ? '#34d399' : '#059669'}
                strokeWidth="1.35"
                strokeLinecap="round"
                className="telemetry-ping-anim"
              />
              <path
                d="M -11 28 C -3.5 34 3.5 34 11 28"
                stroke={isDark ? '#f0a542' : '#1447e6'}
                strokeWidth="1.25"
                strokeLinecap="round"
                className="telemetry-ping-anim"
                style={{ animationDelay: '0.45s' }}
              />
            </g>

            {/* Detailed Aerospace-Grade ISRO Earth-Observation Spacecraft (centered cleanly at 0,0) */}
            <g transform="scale(1.12) translate(-44, -20)">
              {/* === LEFT MULTI-PANEL DEPLOYABLE SOLAR ARRAY (3 hinged segments) === */}
              <rect x="2" y="13" width="9.5" height="12" rx="0.8" fill="url(#solar-array-grad)" stroke={satStroke} strokeWidth="0.9" />
              <path d="M5.2 13V25M8.4 13V25M2 16H11.5M2 19H11.5M2 22H11.5" stroke={satCellGrid} strokeWidth="0.55" />
              <rect x="13" y="13" width="9.5" height="12" rx="0.8" fill="url(#solar-array-grad)" stroke={satStroke} strokeWidth="0.9" />
              <path d="M16.2 13V25M19.4 13V25M13 16H22.5M13 19H22.5M13 22H22.5" stroke={satCellGrid} strokeWidth="0.55" />
              <rect x="24" y="13" width="9" height="12" rx="0.8" fill="url(#solar-array-grad)" stroke={satStroke} strokeWidth="0.9" />
              <path d="M27 13V25M30 13V25M24 16H33M24 19H33M24 22H33" stroke={satCellGrid} strokeWidth="0.55" />
              <path d="M11.5 16H13M11.5 22H13M22.5 16H24M22.5 22H24" stroke={satStroke} strokeWidth="1.1" />
              <path d="M33 15.5L36.5 18.2L33 22.5M33 19H37" stroke={satStroke} strokeWidth="0.95" strokeLinejoin="round" />

              {/* === RIGHT MULTI-PANEL DEPLOYABLE SOLAR ARRAY (3 hinged segments) === */}
              <rect x="55" y="13" width="9" height="12" rx="0.8" fill="url(#solar-array-grad)" stroke={satStroke} strokeWidth="0.9" />
              <path d="M58 13V25M61 13V25M55 16H64M55 19H64M55 22H64" stroke={satCellGrid} strokeWidth="0.55" />
              <rect x="65.5" y="13" width="9.5" height="12" rx="0.8" fill="url(#solar-array-grad)" stroke={satStroke} strokeWidth="0.9" />
              <path d="M68.7 13V25M71.9 13V25M65.5 16H75M65.5 19H75M65.5 22H75" stroke={satCellGrid} strokeWidth="0.55" />
              <rect x="76.5" y="13" width="9.5" height="12" rx="0.8" fill="url(#solar-array-grad)" stroke={satStroke} strokeWidth="0.9" />
              <path d="M79.7 13V25M82.9 13V25M76.5 16H86M76.5 19H86M76.5 22H86" stroke={satCellGrid} strokeWidth="0.55" />
              <path d="M64 16H65.5M64 22H65.5M75 16H76.5M75 22H76.5" stroke={satStroke} strokeWidth="1.1" />
              <path d="M55 15.5L51.5 18.2L55 22.5M55 19H51" stroke={satStroke} strokeWidth="0.95" strokeLinejoin="round" />

              {/* === CENTRAL OCTAGONAL SPACECRAFT BUS & PAYLOAD MODULE === */}
              <rect x="35.8" y="17.2" width="2" height="3.6" rx="0.5" fill={satMetalDark} stroke={satStroke} strokeWidth="0.7" />
              <rect x="50.2" y="17.2" width="2" height="3.6" rx="0.5" fill={satMetalDark} stroke={satStroke} strokeWidth="0.7" />

              <polygon
                points="39.5,10 48.5,10 50.5,12.5 37.5,12.5"
                fill={satMetalLight}
                stroke={satStroke}
                strokeWidth="0.85"
                strokeLinejoin="round"
              />
              <path d="M40.5 10L39.2 6.8H42.2L42.6 10" fill={satMetalDark} stroke={satStroke} strokeWidth="0.75" strokeLinejoin="round" />
              <path d="M46.5 10V5.2" stroke={satStroke} strokeWidth="0.85" strokeLinecap="round" />
              <circle cx="46.5" cy="4.4" r="1.45" fill="#34d399" className="satellite-beacon-anim" />

              <polygon
                points="37.5,12.5 50.5,12.5 51,24.2 48.5,26.2 39.5,26.2 37,24.2"
                fill="url(#mli-gold-grad)"
                stroke={satStroke}
                strokeWidth="0.95"
                strokeLinejoin="round"
              />
              <path d="M40.5 12.5V26.2M47.5 12.5V26.2" stroke="rgba(120,53,15,0.45)" strokeWidth="0.75" />
              <rect x="41.4" y="14.5" width="5.2" height="6.2" rx="0.6" fill={satMetalLight} stroke={satStroke} strokeWidth="0.7" />
              <path d="M41.8 16.5H46.2M41.8 18.6H46.2" stroke={satStroke} strokeWidth="0.55" opacity="0.7" />
              <circle cx="44" cy="23.2" r="1.8" fill="#0f172a" stroke={satStroke} strokeWidth="0.75" />
              <circle cx="43.5" cy="22.7" r="0.55" fill="#7dd3fc" />

              {/* === EARTH-FACING HIGH-GAIN PARABOLIC DISH + FEED HORN === */}
              <path d="M44 26.2V29.2" stroke={satStroke} strokeWidth="1.0" />
              <path
                d="M38.8 29.2 C 41.2 32.4, 46.8 32.4, 49.2 29.2"
                fill={satMetalLight}
                stroke={satStroke}
                strokeWidth="0.95"
                strokeLinecap="round"
              />
              <path d="M41 30.6L44 33.4L47 30.6" stroke={satStroke} strokeWidth="0.7" strokeLinejoin="round" />
              <circle cx="44" cy="33.5" r="0.9" fill="#f59e0b" stroke={satStroke} strokeWidth="0.55" />
            </g>
          </g>
        </svg>

        {/* Smooth parallax wrapper matching akoder.xyz cursor hover tilt */}
        <div
          className="absolute inset-0 z-10 origin-bottom transition-transform duration-300 ease-out"
          style={{
            transform:
              'translate3d(var(--earth-x, 0px), var(--earth-y, 0px), 0) rotate(var(--earth-r, 0deg))',
          }}
        >
          <RotatingEarthCanvas theme={theme} />
        </div>
      </div>
    </footer>
  );
};
