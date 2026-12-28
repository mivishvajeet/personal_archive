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
      className="relative z-20 h-[100svh] min-h-[600px] max-h-[1440px] w-full overflow-hidden bg-[var(--bg-canvas)] text-[var(--text-primary)]"
    >
      {/* Centered Identity — On desktop (md+), hands flank the name row directly so fingertips point at it */}
      <div
        id="home"
        className="pointer-events-auto absolute inset-x-0 top-[27%] sm:top-[22%] md:top-[26%] lg:top-[26%] xl:top-[27%] z-30 flex justify-center px-4"
      >
        <div className="archival-fade-up max-w-full text-center">
          <p className="mb-1.5 sm:mb-2 font-sans text-[14px] sm:text-[16px] font-medium text-[var(--text-primary)]/70 md:text-[17px]">
            Hi, I&rsquo;m
          </p>

          <div className="relative inline-flex max-w-full items-center justify-center gap-2 sm:gap-3 md:gap-4">
            {/* Desktop Left Hand — Fingertip (98.8%, 61%) locked to the left of `<` */}
            <div
              aria-hidden="true"
              className="pointer-events-none select-none hidden md:block absolute right-[calc(100%+clamp(14px,1.8vw,28px))] top-1/2 -translate-y-1/2 w-[clamp(220px,31vw,540px)] 2xl:w-[clamp(520px,37vw,760px)] z-10"
            >
              <div className="archival-hand-left">
                <img
                  src="/assets/aistudio/image_ddc5347f.png"
                  alt=""
                  width={504}
                  height={259}
                  decoding="async"
                  className="archival-hands-art block h-auto w-full object-contain -translate-y-[11%] -rotate-[7deg] origin-[98.8%_61%]"
                />
              </div>
            </div>

            <div className="group inline-flex max-w-full items-center justify-center gap-2 sm:gap-3 md:gap-4">
              <span
                aria-hidden="true"
                className="font-serif-editorial text-xl sm:text-2xl md:text-3xl lg:text-4xl transition-transform duration-300 ease-out group-hover:-translate-x-1.5 motion-reduce:transition-none text-[var(--text-primary)]/85 shrink-0"
              >
                &lt;
              </span>
              <h1 className="font-serif-editorial italic font-normal leading-[1.08] tracking-[-0.02em] underline decoration-[1px] underline-offset-[5px] md:underline-offset-[7px] text-[var(--text-primary)] text-[clamp(1.95rem,4.6vw,4.35rem)] whitespace-nowrap">
                {name}
              </h1>
              <span
                aria-hidden="true"
                className="font-serif-editorial text-xl sm:text-2xl md:text-3xl lg:text-4xl transition-transform duration-300 ease-out group-hover:translate-x-1.5 motion-reduce:transition-none text-[var(--text-primary)]/85 shrink-0"
              >
                &gt;
              </span>
            </div>

            {/* Desktop Right Hand — Fingertip (2.1%, 32.4%) locked to the right of `>` */}
            <div
              aria-hidden="true"
              className="pointer-events-none select-none hidden md:block absolute left-[calc(100%+clamp(8px,1.4vw,22px))] top-1/2 -translate-y-1/2 w-[clamp(230px,32vw,560px)] 2xl:w-[clamp(540px,38vw,780px)] z-10"
            >
              <div className="archival-hand-right">
                <img
                  src="/assets/aistudio/image_076ee3c2.png"
                  alt=""
                  width={528}
                  height={259}
                  decoding="async"
                  className="archival-hands-art block h-auto w-full object-contain translate-y-[17.6%]"
                />
              </div>
            </div>
          </div>

          <div className="mt-4 sm:mt-5 space-y-0.5 font-sans not-italic text-center">
            <p className="text-[12px] sm:text-[13px] font-medium uppercase tracking-[0.16em] text-[var(--text-primary)]/60">
              Human
            </p>
            <p className="text-[14px] sm:text-[15.5px] font-normal tracking-[-0.01em] text-[var(--text-primary)]/75">
              Just a person interested in everything
            </p>
          </div>
        </div>
      </div>

      {/* Mobile Reaching Hands Row — Below the Name (<768px only) */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none flex md:hidden absolute inset-x-0 top-[54%] sm:top-[46%] z-20 items-center justify-between"
      >
        {/* Left Reaching Hand */}
        <div className="archival-hand-left -ml-[6%] sm:-ml-[4%] w-[43%] max-w-[215px] sm:w-[32%] sm:max-w-[250px] shrink-0">
          <img
            src="/assets/aistudio/image_ddc5347f.png"
            alt=""
            width={504}
            height={259}
            decoding="async"
            className="archival-hands-art block h-auto w-full object-contain translate-y-[4%]"
          />
        </div>

        {/* Right Reaching Hand (shifted slightly up to match left hand's visual midline) */}
        <div className="archival-hand-right -mr-[6%] sm:-mr-[4%] w-[44%] max-w-[224px] sm:w-[33%] sm:max-w-[260px] shrink-0">
          <img
            src="/assets/aistudio/image_076ee3c2.png"
            alt=""
            width={528}
            height={259}
            decoding="async"
            className="archival-hands-art block h-auto w-full object-contain -translate-y-[3%]"
          />
        </div>
      </div>

      {/* Bottom Renaissance Crowd Frieze — Full Figure Presence on Mobile & Edge-to-Edge on Desktop */}
      <div className="pointer-events-none select-none absolute inset-x-0 bottom-0 z-10 flex justify-center overflow-hidden">
        <img
          src="/assets/aistudio/image_348bcf08.png"
          alt="Renaissance gathering frieze across the lower edge"
          width={1448}
          height={561}
          decoding="async"
          fetchPriority="high"
          className="archival-ink-art block h-auto w-[195%] max-w-none sm:w-[130%] lg:w-full shrink-0 object-contain object-bottom opacity-72 translate-y-[3%] lg:translate-y-[5%]"
        />
      </div>
    </section>
  );
};
