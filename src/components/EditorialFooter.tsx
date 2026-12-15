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

export const EditorialFooter: React.FC<EditorialFooterProps> = ({
  personal,
  theme,
}) => {
  const footerRef = useRef<HTMLElement | null>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [inViewport, setInViewport] = useState(true);
  const [imageError, setImageError] = useState(false);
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
      { threshold: 0.12 }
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
      {/* Akoder-style Centered Stoic Quote & Personal Colophon Stack */}
      <div className="ak-footer-stack relative z-10 mx-auto flex max-w-[48rem] flex-col items-center px-6 pt-14 pb-8 sm:pt-16">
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
            className="ak-footer-item mt-3.5 font-mono-code text-[10px] tracking-[0.14em] uppercase text-[var(--text-muted)]"
            style={{ '--item-delay': '120ms' } as React.CSSProperties}
          >
            Marcus Aurelius
          </figcaption>
        </figure>

        {/* Personal Chai Sign-Off Line (Mirroring Akoder's coffee colophon) */}
        <div
          className="ak-footer-item mt-6 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-center font-mono-code text-[11px] leading-relaxed tracking-[0.05em] text-[var(--text-muted)]"
          style={{ '--item-delay': '260ms' } as React.CSSProperties}
        >
          <span>Made with curiosity and lots of chai.</span>
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            className="inline-block text-[var(--accent)]"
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
          className="ak-footer-item no-print mt-5 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs text-[var(--text-secondary)]"
          style={{ '--item-delay': '380ms' } as React.CSSProperties}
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
          <a
            href={personal.goodreads}
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex items-center gap-1 py-1 font-mono-code text-xs hover:text-[var(--accent)] transition-colors"
          >
            <span>Goodreads</span>
            <ArrowUpRight className="w-3 h-3 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
          </a>
          <button
            type="button"
            onClick={handleCopyEmail}
            className="inline-flex items-center gap-1 py-1 font-mono-code text-xs hover:text-[var(--accent)] transition-colors cursor-pointer"
          >
            {copiedEmail ? (
              <>
                <Check className="w-3 h-3 text-[var(--accent)]" aria-hidden="true" />
                <span>Email copied</span>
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
            className="inline-flex items-center gap-1 min-h-[32px] px-2.5 rounded-[4px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors cursor-pointer"
          >
            <ArrowUp className="w-3 h-3" aria-hidden="true" />
            <span className="font-mono-code text-[11px]">Top</span>
          </button>
        </div>

        <p
          className="ak-footer-item mt-4 font-mono-code text-[10px] text-[var(--text-faint)]"
          style={{ '--item-delay': '460ms' } as React.CSSProperties}
        >
          © {new Date().getFullYear()} {personal.name} · {personal.location}
        </p>
      </div>

      {/* Rising Animated Nocturne Horizon Stage (Existing Assets Only, Zero Cat Animation) */}
      <div
        className="ak-horizon-stage relative mx-auto max-w-[48rem] h-[112px] sm:h-[136px] overflow-hidden"
        aria-hidden="true"
      >
        {!imageError ? (
          <div className="relative w-full h-full">
            <picture
              className={`absolute inset-0 block ${
                theme === 'dark'
                  ? 'mix-blend-screen opacity-75'
                  : 'mix-blend-multiply opacity-45'
              }`}
            >
              <source srcSet="/wallpapers/nocturne/nocturne-7.avif" type="image/avif" />
              <img
                src="/wallpapers/nocturne/nocturne-7.webp"
                alt=""
                width={1200}
                height={672}
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                onError={() => setImageError(true)}
                className={`w-full h-full object-cover object-bottom nocturne-footer-motion ${
                  theme === 'light'
                    ? 'invert contrast-[1.85] brightness-[1.08] grayscale'
                    : 'contrast-[1.08] grayscale'
                }`}
              />
            </picture>

            <picture
              className={`absolute inset-0 block nocturne-footer-sky ${
                theme === 'dark' ? 'mix-blend-screen' : 'mix-blend-multiply'
              }`}
            >
              <source srcSet="/wallpapers/nocturne/nocturne-2.avif" type="image/avif" />
              <img
                src="/wallpapers/nocturne/nocturne-2.webp"
                alt=""
                width={1200}
                height={672}
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                className={`w-full h-full object-cover object-center ${
                  theme === 'light'
                    ? 'invert contrast-[1.8] brightness-[1.08] grayscale'
                    : 'contrast-[1.05] grayscale'
                }`}
              />
            </picture>

            <div
              className="nocturne-beam-breath pointer-events-none absolute inset-0"
              style={{
                background:
                  theme === 'dark'
                    ? 'radial-gradient(ellipse 46% 80% at 50% 80%, rgba(84, 162, 255, 0.16) 0%, transparent 74%)'
                    : 'radial-gradient(ellipse 46% 80% at 50% 80%, rgba(20, 71, 230, 0.09) 0%, transparent 74%)',
              }}
            />
          </div>
        ) : (
          <div className="w-full h-full nocturne-stipple-fallback opacity-25" />
        )}

        {/* Top & side feathering so horizon rises cleanly out of pure monochrome canvas */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              theme === 'dark'
                ? 'linear-gradient(180deg, #0a0a0a 0%, transparent 55%)'
                : 'linear-gradient(180deg, #ffffff 0%, transparent 55%)',
          }}
        />
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              theme === 'dark'
                ? 'linear-gradient(90deg, #0a0a0a 0%, transparent 12%, transparent 88%, #0a0a0a 100%)'
                : 'linear-gradient(90deg, #ffffff 0%, transparent 12%, transparent 88%, #ffffff 100%)',
          }}
        />
      </div>
    </footer>
  );
};
