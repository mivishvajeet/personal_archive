import React, { useEffect, useRef, useState } from 'react';
import { ArrowUp, ArrowUpRight, Check, Copy } from 'lucide-react';

interface EditorialFooterProps {
  personal: {
    name: string;
    location: string;
    email: string;
    github: string;
    linkedin: string;
    goodreads: string;
  };
  theme: 'dark' | 'light';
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

const PIXEL_STARS = [
  { left: '11%', top: '26%', size: 2, dur: '3.6s', delay: '0.2s' },
  { left: '21%', top: '14%', size: 2.5, dur: '4.4s', delay: '1.1s' },
  { left: '34%', top: '22%', size: 2, dur: '3.9s', delay: '0.6s' },
  { left: '66%', top: '20%', size: 2, dur: '4.8s', delay: '0.4s' },
  { left: '79%', top: '12%', size: 2.5, dur: '3.4s', delay: '1.4s' },
  { left: '89%', top: '28%', size: 2, dur: '4.2s', delay: '0.9s' },
];

export const EditorialFooter: React.FC<EditorialFooterProps> = ({
  personal,
  theme,
}) => {
  const footerRef = useRef<HTMLElement | null>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [inViewport, setInViewport] = useState(true);
  const [copiedEmail, setCopiedEmail] = useState(false);

  useEffect(() => {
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

  const handleCopyEmail = () => {
    navigator.clipboard.writeText(personal.email);
    setCopiedEmail(true);
    window.setTimeout(() => setCopiedEmail(false), 2000);
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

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
      {/* Centered Stoic Quote & Personal Colophon Stack */}
      <div className="ak-footer-stack relative z-10 mx-auto flex max-w-[48rem] flex-col items-center px-6 pt-12 pb-3 sm:pt-14">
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
            className="ak-footer-item mt-3 font-mono-code text-[10px] tracking-[0.14em] uppercase text-[var(--accent-warm)]"
            style={{ '--item-delay': '120ms' } as React.CSSProperties}
          >
            Marcus Aurelius
          </figcaption>
        </figure>

        {/* Personal Chai Sign-Off Line */}
        <div
          className="ak-footer-item mt-5 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-center font-mono-code text-[11px] leading-relaxed tracking-[0.04em] text-[var(--text-muted)]"
          style={{ '--item-delay': '240ms' } as React.CSSProperties}
        >
          <span>Made with curiosity and lots of chai.</span>
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            className="inline-block text-[var(--accent-warm)]"
            aria-hidden="true"
          >
            <path
              d="M5 10 H16 V15 C16 17.8 13.8 19.5 10.5 19.5 C7.2 19.5 5 17.8 5 15 V10 Z"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <path
              d="M16 11.5 H18 C19.1 11.5 20 12.4 20 13.5 C20 14.6 19.1 15.5 18 15.5 H16"
              stroke="currentColor"
              strokeWidth="1.6"
            />
            <path
              d="M8.5 7 C8.5 5.8 9.5 5.8 9.5 4.5 M12.5 7 C12.5 5.8 13.5 5.8 13.5 4.5"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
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
            className="group inline-flex items-center gap-1 py-1 font-mono-code text-xs hover:text-[var(--accent-warm)] transition-colors"
          >
            <span>GitHub</span>
            <ArrowUpRight className="w-3 h-3 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
          </a>
          <a
            href={personal.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex items-center gap-1 py-1 font-mono-code text-xs hover:text-[var(--accent-warm)] transition-colors"
          >
            <span>LinkedIn</span>
            <ArrowUpRight className="w-3 h-3 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
          </a>
          <a
            href={personal.goodreads}
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex items-center gap-1 py-1 font-mono-code text-xs hover:text-[var(--accent-warm)] transition-colors"
          >
            <span>Goodreads</span>
            <ArrowUpRight className="w-3 h-3 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
          </a>
          <button
            type="button"
            onClick={handleCopyEmail}
            className="inline-flex items-center gap-1 py-1 font-mono-code text-xs hover:text-[var(--accent-warm)] transition-colors cursor-pointer"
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
            className="inline-flex items-center gap-1 min-h-[30px] px-2.5 rounded-[4px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--accent-warm)] hover:text-[var(--accent-warm)] transition-colors cursor-pointer"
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

      {/* Animated Pixelated Earth Horizon + Orbiting Satellite Stage */}
      <div
        className="ak-horizon-stage relative mx-auto max-w-[48rem] pt-12 sm:pt-14 overflow-hidden select-none"
        aria-hidden="true"
      >
        {/* Subtle twinkling stars in dark mode */}
        {theme === 'dark' &&
          PIXEL_STARS.map((star, idx) => (
            <span
              key={idx}
              className="star-twinkle-anim pointer-events-none absolute rounded-full bg-amber-100/80"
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
          ))}

        {/* Delicate dashed orbital track hugging the curve of the Earth */}
        <svg
          viewBox="0 0 600 120"
          fill="none"
          className="pointer-events-none absolute inset-x-0 top-3 z-10 mx-auto w-full max-w-[580px] h-auto"
        >
          <path
            d="M 35 108 Q 300 -18 565 108"
            stroke="currentColor"
            strokeWidth="1"
            strokeDasharray="3 5"
            className="text-[var(--text-faint)] opacity-35"
          />
        </svg>

        {/* Orbiting Satellite hovering smoothly along the orbital arc above Earth */}
        <div className="pointer-events-none absolute left-1/2 top-5 sm:top-6 z-20 -translate-x-1/2">
          <div className="satellite-orbit-anim">
            <svg
              width="40"
              height="22"
              viewBox="0 0 40 22"
              fill="none"
              className="drop-shadow-[0_2px_6px_rgba(0,0,0,0.28)]"
            >
              {/* Left Solar Panel Wing */}
              <rect
                x="1.5"
                y="6.5"
                width="11"
                height="7"
                rx="1"
                fill={theme === 'dark' ? '#1e3a5f' : '#2563eb'}
                stroke={theme === 'dark' ? '#e4e4e7' : '#0a0a0a'}
                strokeWidth="1.2"
              />
              <path
                d="M5.2 6.5V13.5M8.8 6.5V13.5M1.5 10H12.5"
                stroke={theme === 'dark' ? '#93c5fd' : '#dbeafe'}
                strokeWidth="0.7"
              />
              {/* Right Solar Panel Wing */}
              <rect
                x="27.5"
                y="6.5"
                width="11"
                height="7"
                rx="1"
                fill={theme === 'dark' ? '#1e3a5f' : '#2563eb'}
                stroke={theme === 'dark' ? '#e4e4e7' : '#0a0a0a'}
                strokeWidth="1.2"
              />
              <path
                d="M31.2 6.5V13.5M34.8 6.5V13.5M27.5 10H38.5"
                stroke={theme === 'dark' ? '#93c5fd' : '#dbeafe'}
                strokeWidth="0.7"
              />
              {/* Struts */}
              <path
                d="M12.5 10H15.5M24.5 10H27.5"
                stroke={theme === 'dark' ? '#e4e4e7' : '#0a0a0a'}
                strokeWidth="1.4"
              />
              {/* Central Satellite Body */}
              <rect
                x="15.5"
                y="5"
                width="9"
                height="10"
                rx="1.5"
                fill={theme === 'dark' ? '#f4f4f5' : '#ffffff'}
                stroke={theme === 'dark' ? '#e4e4e7' : '#0a0a0a'}
                strokeWidth="1.3"
              />
              {/* Gold Foil Thermal Detail */}
              <rect x="17.5" y="7" width="5" height="6" rx="0.6" fill="#f59e0b" />
              {/* Lower Dish Antenna */}
              <path
                d="M20 15V18M17.5 18.5C18.8 19.6 21.2 19.6 22.5 18.5"
                stroke={theme === 'dark' ? '#e4e4e7' : '#0a0a0a'}
                strokeWidth="1.2"
                strokeLinecap="round"
              />
              {/* Blinking Telemetry Beacon */}
              <circle
                cx="20"
                cy="3.2"
                r="1.6"
                fill="#34d399"
                className="satellite-beacon-anim"
              />
            </svg>
          </div>
        </div>

        {/* Subtle restrained atmospheric rim glow right behind the Earth curve */}
        <div
          className="earth-glow-anim pointer-events-none absolute inset-x-10 bottom-0 h-24 sm:h-28"
          style={{
            background:
              theme === 'dark'
                ? 'radial-gradient(ellipse 60% 80% at 50% 100%, rgba(125, 211, 252, 0.2) 0%, transparent 72%)'
                : 'radial-gradient(ellipse 60% 80% at 50% 100%, rgba(59, 130, 246, 0.14) 0%, transparent 72%)',
          }}
        />

        {/* Attached Pixelated Blue Earth Dome — gently drifting */}
        <div className="relative z-10 flex justify-center px-2 sm:px-6">
          <img
            src="/assets/aistudio/image_a38a109b.png"
            alt=""
            width={395}
            height={104}
            loading="lazy"
            decoding="async"
            className={`earth-dome-anim block w-full max-w-[540px] h-auto object-contain ${
              theme === 'dark' ? 'brightness-105' : 'contrast-105'
            }`}
            style={{ imageRendering: 'pixelated' }}
          />
        </div>
      </div>
    </footer>
  );
};
