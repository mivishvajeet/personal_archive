import React, { useEffect, useRef, useState } from 'react';
import { ArrowUp, ArrowUpRight, Check, Copy } from 'lucide-react';

interface EditorialFooterProps {
  personal: {
    name: string;
    location: string;
    email: string;
    github: string;
    linkedin: string;
  };
  theme: 'dark' | 'light';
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

  const handleCopyEmail = () => {
    navigator.clipboard.writeText(personal.email);
    setCopiedEmail(true);
    window.setTimeout(() => setCopiedEmail(false), 2000);
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const activeSat = ISRO_SATELLITES[satIndex];
  const satStroke = theme === 'dark' ? '#f3f4f6' : '#0a0a0a';
  const satPanelFill = theme === 'dark' ? '#1e3a5f' : '#2563eb';
  const satGridStroke = theme === 'dark' ? '#93c5fd' : '#dbeafe';
  const satBodyFill = theme === 'dark' ? '#f4f4f5' : '#ffffff';
  const starColorClass =
    theme === 'dark' ? 'text-amber-200/80' : 'text-[#1447e6]/45';
  const dotColorClass =
    theme === 'dark' ? 'bg-zinc-200/70' : 'bg-zinc-500/45';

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

      {/* Centered Stoic Quote & Personal Colophon Stack */}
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
          style={{ '--item-delay': '240ms' } as React.CSSProperties}
        >
          <span>Made with curiosity.</span>
          <span className="text-xs leading-none" aria-hidden="true">✨</span>
        </p>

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
          © {new Date().getFullYear()} {personal.name} · {personal.location}
        </p>
      </div>

      {/* Larger Full-Width Pixelated Earth Horizon + Larger Path-Locked Interactive ISRO Satellite */}
      <div className="ak-horizon-stage relative z-10 w-full pt-14 sm:pt-20 overflow-hidden select-none">
        {/* ISRO Satellite Hover Badge */}
        <div
          role="status"
          aria-live="polite"
          className={`pointer-events-none absolute top-2 left-1/2 -translate-x-1/2 z-30 inline-flex items-center gap-1.5 whitespace-nowrap rounded-[6px] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 py-1 font-mono-code text-[10px] text-[var(--text-primary)] shadow-md transition-all duration-200 ${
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

        {/* Full-Width Responsive Concentric Planetary Orbit Track + Hover Telemetry Trail */}
        <svg
          ref={orbitSvgRef}
          viewBox="0 0 640 195"
          fill="none"
          className="pointer-events-none absolute inset-x-0 top-1 sm:top-2 z-20 w-full h-auto overflow-visible"
        >
          <defs>
            {/* Gradient for the glowing orbital telemetry stream along the arc */}
            <linearGradient id="orbit-telemetry-grad" x1="0%" y1="50%" x2="100%" y2="50%">
              <stop offset="0%" stopColor={theme === 'dark' ? '#34d399' : '#059669'} stopOpacity="0" />
              <stop offset="28%" stopColor={theme === 'dark' ? '#34d399' : '#1447e6'} stopOpacity="0.85" />
              <stop offset="50%" stopColor={theme === 'dark' ? '#f0a542' : '#1447e6'} stopOpacity="0.95" />
              <stop offset="72%" stopColor={theme === 'dark' ? '#34d399' : '#059669'} stopOpacity="0.85" />
              <stop offset="100%" stopColor={theme === 'dark' ? '#34d399' : '#059669'} stopOpacity="0" />
            </linearGradient>

            {/* Tapered wake trail behind the moving satellite */}
            <linearGradient id="sat-wake-grad" x1="0%" y1="50%" x2="100%" y2="50%">
              <stop offset="0%" stopColor={theme === 'dark' ? '#34d399' : '#1447e6'} stopOpacity="0" />
              <stop offset="55%" stopColor={theme === 'dark' ? '#34d399' : '#1447e6'} stopOpacity="0.45" />
              <stop offset="100%" stopColor={theme === 'dark' ? '#fbbf24' : '#059669'} stopOpacity="0.9" />
            </linearGradient>
          </defs>

          {/* Smooth cubic-bezier planetary arc concentric with the pixelated Earth curvature */}
          <path
            id="earth-orbit-arc"
            d="M 6 164 C 170 46, 470 46, 634 164"
            stroke="currentColor"
            strokeWidth="1.1"
            strokeDasharray="4 6"
            className={`transition-opacity duration-300 ${
              satHovered ? 'text-[var(--text-muted)] opacity-60' : 'text-[var(--text-faint)] opacity-35'
            }`}
          />

          {/* Subtle flowing orbital telemetry stream revealed on satellite hover */}
          <path
            d="M 6 164 C 170 46, 470 46, 634 164"
            stroke="url(#orbit-telemetry-grad)"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeDasharray="10 14"
            className={`telemetry-flow-anim transition-opacity duration-300 ${
              satHovered ? 'opacity-90' : 'opacity-0'
            }`}
          />

          <g
            transform={reducedMotion ? 'translate(320, 76)' : undefined}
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
            className="pointer-events-auto cursor-pointer drop-shadow-[0_3px_8px_rgba(0,0,0,0.35)] focus:outline-none"
          >
            <title>{`ISRO · ${activeSat.name} (${activeSat.orbit})`}</title>
            {!reducedMotion && (
              <>
                <animateMotion
                  dur="24s"
                  repeatCount="indefinite"
                  rotate="auto"
                >
                  <mpath href="#earth-orbit-arc" />
                </animateMotion>
                <animate
                  attributeName="opacity"
                  values="0;1;1;1;0"
                  keyTimes="0;0.08;0.5;0.92;1"
                  dur="24s"
                  repeatCount="indefinite"
                />
              </>
            )}

            {/* Generous transparent hit target for effortless hovering */}
            <circle cx="0" cy="0" r="36" fill="transparent" />

            {/* Subtle tapered telemetry contrail + signal dots trailing behind the satellite on hover */}
            <g
              className={`pointer-events-none transition-opacity duration-300 ${
                satHovered ? 'opacity-100' : 'opacity-0'
              }`}
              aria-hidden="true"
            >
              {/* Soft tapered telemetry wake */}
              <path
                d="M -86 -1 L -26 -3.2 L -26 2.8 L -86 1 Z"
                fill="url(#sat-wake-grad)"
                opacity="0.42"
              />
              <line
                x1="-82"
                y1="0"
                x2="-26"
                y2="0"
                stroke="url(#sat-wake-grad)"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeDasharray="4 4"
              />
              {/* Trailing telemetry packet dots */}
              <circle cx="-36" cy="0" r="1.7" fill={theme === 'dark' ? '#fbbf24' : '#1447e6'} opacity="0.9" />
              <circle cx="-50" cy="0" r="1.35" fill={theme === 'dark' ? '#34d399' : '#059669'} opacity="0.68" />
              <circle cx="-64" cy="0" r="1.0" fill={theme === 'dark' ? '#34d399' : '#059669'} opacity="0.42" />

              {/* Downlink telemetry wave arcs radiating from the dish toward Earth */}
              <path
                d="M -5 16 C -1.5 19.5 1.5 19.5 5 16"
                stroke={theme === 'dark' ? '#34d399' : '#059669'}
                strokeWidth="1.2"
                strokeLinecap="round"
                className="telemetry-ping-anim"
              />
              <path
                d="M -9 21 C -3 26.5 3 26.5 9 21"
                stroke={theme === 'dark' ? '#f0a542' : '#1447e6'}
                strokeWidth="1.1"
                strokeLinecap="round"
                className="telemetry-ping-anim"
                style={{ animationDelay: '0.45s' }}
              />
            </g>

            {/* Scaled-up crisp ISRO satellite (1.48x) centered cleanly on the orbital arc */}
            <g transform="scale(1.48) translate(-19, -11)">
              {/* Left Solar Panel Wing */}
              <rect
                x="1"
                y="6.2"
                width="10.8"
                height="7.6"
                rx="1.1"
                fill={satPanelFill}
                stroke={satStroke}
                strokeWidth="1.15"
              />
              <path
                d="M4.6 6.2V13.8M8.2 6.2V13.8M1 10H11.8"
                stroke={satGridStroke}
                strokeWidth="0.65"
              />
              {/* Right Solar Panel Wing */}
              <rect
                x="26.2"
                y="6.2"
                width="10.8"
                height="7.6"
                rx="1.1"
                fill={satPanelFill}
                stroke={satStroke}
                strokeWidth="1.15"
              />
              <path
                d="M29.8 6.2V13.8M33.4 6.2V13.8M26.2 10H37"
                stroke={satGridStroke}
                strokeWidth="0.65"
              />
              {/* Struts */}
              <path d="M11.8 10H14.4M23.6 10H26.2" stroke={satStroke} strokeWidth="1.25" />
              {/* Central Satellite Bus */}
              <rect
                x="14.4"
                y="4.8"
                width="9.2"
                height="10.4"
                rx="1.6"
                fill={satBodyFill}
                stroke={satStroke}
                strokeWidth="1.2"
              />
              {/* Gold Foil Thermal Detail */}
              <rect x="16.4" y="6.8" width="5.2" height="6.4" rx="0.7" fill="#f59e0b" />
              {/* Lower Dish Antenna pointing toward Earth */}
              <path
                d="M19 15.2V18.2M16.2 18.8C17.6 20 20.4 20 21.8 18.8"
                stroke={satStroke}
                strokeWidth="1.15"
                strokeLinecap="round"
              />
              {/* Blinking Emerald Telemetry Beacon */}
              <circle
                cx="19"
                cy="2.9"
                r="1.7"
                fill="#34d399"
                className="satellite-beacon-anim"
              />
            </g>
          </g>
        </svg>

        {/* Richer atmospheric rim glow behind the larger Earth curve */}
        <div
          className="earth-glow-anim pointer-events-none absolute inset-x-0 bottom-0 h-32 sm:h-44"
          aria-hidden="true"
          style={{
            background:
              theme === 'dark'
                ? 'radial-gradient(ellipse 75% 88% at 50% 100%, rgba(125, 211, 252, 0.24) 0%, transparent 74%)'
                : 'radial-gradient(ellipse 75% 88% at 50% 100%, rgba(59, 130, 246, 0.16) 0%, transparent 74%)',
          }}
        />

        {/* Full-Bleed Enlarged Pixelated Blue Earth Dome spanning edge-to-edge */}
        <div className="relative z-10 flex justify-center overflow-hidden" aria-hidden="true">
          <img
            src="/assets/aistudio/image_a38a109b.png"
            alt=""
            width={395}
            height={104}
            loading="lazy"
            decoding="async"
            className={`earth-dome-anim block w-[114%] max-w-none -mx-[7%] sm:w-[108%] sm:-mx-[4%] h-auto object-cover object-top ${
              theme === 'dark' ? 'brightness-105' : 'contrast-105'
            }`}
            style={{ imageRendering: 'pixelated' }}
          />
        </div>
      </div>
    </footer>
  );
};
