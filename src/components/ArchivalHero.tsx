import React from 'react';

interface ArchivalHeroProps {
  name: string;
}

/**
 * Responsive archival hero modeled on the reference composition:
 * - Centered name locked in the clear upper sky band (centering decoupled
 *   from the fade-up transform animation so it never shifts horizontally).
 * - Paired left & right Sistine hands inside a shared flex row strictly
 *   below the name and above the Renaissance frieze, aligned to the same
 *   visual midline across all breakpoints.
 * - Full-bleed Renaissance crowd frieze scaled generously on mobile so the
 *   figures anchor the lower viewport cleanly without a tall empty gap.
 */
export const ArchivalHero: React.FC<ArchivalHeroProps> = ({ name }) => {
  return (
    <section
      id="top"
      aria-label="Introduction"
      className="relative z-20 h-[100svh] min-h-[600px] max-h-[1440px] w-full overflow-x-clip bg-[var(--bg-canvas)] text-[var(--text-primary)]"
    >
      {/* Centered Identity — Matched to reference sky position (desktop md+) and lowered close above hands on mobile */}
      <div
        id="home"
        className="pointer-events-auto absolute inset-x-0 top-[33%] sm:top-[27%] md:top-[29%] lg:top-[28.5%] xl:top-[28%] z-30 flex justify-center px-4"
      >
        <div className="archival-fade-up max-w-full text-center">
          <p className="mb-1.5 sm:mb-2 md:mb-3 font-sans text-[14px] sm:text-[16px] font-medium text-[var(--text-primary)]/70 md:text-[18px]">
            Hi, I&rsquo;m
          </p>

          <div className="group inline-flex max-w-full items-center justify-center gap-2 sm:gap-3 md:gap-5">
            <span
              aria-hidden="true"
              className="font-serif-editorial text-xl sm:text-2xl md:text-3xl lg:text-4xl transition-transform duration-300 ease-out group-hover:-translate-x-1.5 motion-reduce:transition-none text-[var(--text-primary)]/85 shrink-0"
            >
              &lt;
            </span>
            <h1 className="font-serif-editorial italic font-normal leading-[1.08] tracking-[-0.02em] underline decoration-[1px] underline-offset-[5px] md:underline-offset-[7px] text-[var(--text-primary)] text-[clamp(1.95rem,4.4vw,4.35rem)] whitespace-nowrap">
              {name}
            </h1>
            <span
              aria-hidden="true"
              className="font-serif-editorial text-xl sm:text-2xl md:text-3xl lg:text-4xl transition-transform duration-300 ease-out group-hover:translate-x-1.5 motion-reduce:transition-none text-[var(--text-primary)]/85 shrink-0"
            >
              &gt;
            </span>
          </div>

          <div className="mt-4 sm:mt-5 md:mt-6 space-y-0.5 font-sans not-italic text-center">
            <p className="text-[12px] sm:text-[13px] font-medium uppercase tracking-[0.16em] text-[var(--text-primary)]/60">
              Human
            </p>
            <p className="text-[14px] sm:text-[15.5px] md:text-[16px] font-normal tracking-[-0.01em] text-[var(--text-primary)]/75">
              Just a person interested in everything
            </p>
          </div>
        </div>
      </div>

      {/* Single Responsive Reaching Hands Row — Full hands visible without negative edge cropping */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none flex absolute inset-x-0 top-[56%] sm:top-[49%] md:top-[31%] lg:top-[30.5%] xl:top-[30%] z-20 items-center md:items-start justify-between"
      >
        {/* Left Reaching Hand */}
        <div className="archival-hand-left ml-0 w-[40%] max-w-[215px] sm:w-[32%] sm:max-w-[260px] md:w-[19vw] md:max-w-none lg:w-[21vw] xl:w-[22vw] shrink-0">
          <img
            src="/art/hero-hand-left.webp"
            alt=""
            width={504}
            height={259}
            loading="eager"
            decoding="sync"
            fetchPriority="high"
            className="archival-hands-art block h-auto w-full object-contain translate-y-[4%] md:translate-y-0"
          />
        </div>

        {/* Right Reaching Hand */}
        <div className="archival-hand-right mr-0 w-[41%] max-w-[224px] sm:w-[33%] sm:max-w-[270px] md:w-[19vw] md:max-w-none lg:w-[21vw] xl:w-[22vw] shrink-0">
          <img
            src="/art/hero-hand-right.webp"
            alt=""
            width={528}
            height={259}
            loading="eager"
            decoding="sync"
            fetchPriority="high"
            className="archival-hands-art block h-auto w-full object-contain -translate-y-[3%] md:translate-y-0"
          />
        </div>
      </div>

      {/* Bottom Renaissance Crowd Frieze — Framed generously on mobile/tablet, full edge-to-edge on desktop */}
      <div className="pointer-events-none select-none absolute inset-x-0 bottom-0 z-10 flex justify-center">
        <img
          src="/art/hero-crowd.webp"
          alt="Renaissance gathering frieze across the lower edge"
          width={1448}
          height={561}
          loading="eager"
          decoding="async"
          fetchPriority="high"
          className="archival-ink-art block h-[38svh] min-h-[260px] max-h-[340px] w-full object-cover object-[52%_100%] sm:h-[34svh] sm:min-h-[260px] sm:max-h-[360px] sm:object-[50%_100%] lg:h-auto lg:min-h-0 lg:max-h-none lg:object-contain lg:object-bottom opacity-85 dark:opacity-74"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-10 sm:h-12 md:h-14 bg-gradient-to-t from-[var(--bg-canvas)]/80 via-[var(--bg-canvas)]/25 to-transparent"
        />
      </div>
    </section>
  );
};
