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
 * - Full-bleed Renaissance crowd frieze pinned flush to bottom-0 without
 *   top-cropping (image_348bcf08.png contains ~38.5% transparent headroom).
 */
export const ArchivalHero: React.FC<ArchivalHeroProps> = ({ name }) => {
  return (
    <section
      id="top"
      aria-label="Introduction"
      className="relative z-20 h-[100svh] min-h-[600px] max-h-[1440px] w-full overflow-hidden bg-[var(--bg-canvas)] text-[var(--text-primary)]"
    >
      {/* Centered Identity — Upper Clear Zone (centering decoupled from animation) */}
      <div
        id="home"
        className="pointer-events-auto absolute inset-x-0 top-[18%] sm:top-[19%] md:top-[18%] lg:top-[17%] xl:top-[19%] z-30 flex justify-center px-4"
      >
        <div className="archival-fade-up max-w-full text-center">
          <p className="mb-1.5 sm:mb-2 font-sans text-[14px] sm:text-[16px] font-medium text-[var(--text-primary)]/70 md:text-[17px]">
            Hi, I&rsquo;m
          </p>

          <div className="group inline-flex max-w-full items-center justify-center gap-2 sm:gap-3 md:gap-4">
            <span
              aria-hidden="true"
              className="font-serif-editorial text-xl sm:text-2xl md:text-3xl lg:text-4xl transition-transform duration-300 ease-out group-hover:-translate-x-1.5 motion-reduce:transition-none text-[var(--text-primary)]/85 shrink-0"
            >
              &lt;
            </span>
            <h1 className="font-serif-editorial italic font-normal leading-[1.08] tracking-[-0.02em] underline decoration-[1px] underline-offset-[5px] md:underline-offset-[7px] text-[var(--text-primary)] text-[clamp(1.9rem,4.6vw,4.35rem)] whitespace-nowrap">
              {name}
            </h1>
            <span
              aria-hidden="true"
              className="font-serif-editorial text-xl sm:text-2xl md:text-3xl lg:text-4xl transition-transform duration-300 ease-out group-hover:translate-x-1.5 motion-reduce:transition-none text-[var(--text-primary)]/85 shrink-0"
            >
              &gt;
            </span>
          </div>
        </div>
      </div>

      {/* Reaching Hands Row — Aligned Midlines, Edge-Anchored, Clear of Name & Frieze */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none absolute inset-x-0 top-[42%] sm:top-[40%] md:top-[38%] lg:top-[35%] xl:top-[34%] z-20 flex items-center justify-between"
      >
        {/* Left Reaching Hand */}
        <div className="archival-hand-left -ml-[5%] sm:-ml-[4%] md:-ml-[3%] lg:-ml-[2%] w-[41%] max-w-[205px] sm:w-[32%] sm:max-w-[250px] md:w-[27%] md:max-w-[285px] lg:w-[24%] lg:max-w-[360px] xl:max-w-[440px] 2xl:max-w-[480px] shrink-0">
          <img
            src="/assets/aistudio/image_ddc5347f.png"
            alt=""
            width={504}
            height={259}
            decoding="async"
            className="archival-hands-art block h-auto w-full object-contain translate-y-[4%]"
          />
        </div>

        {/* Right Reaching Hand (slightly shifted upward to match left hand's visual midline) */}
        <div className="archival-hand-right -mr-[5%] sm:-mr-[4%] md:-mr-[3%] lg:-mr-[2%] w-[42%] max-w-[214px] sm:w-[33%] sm:max-w-[260px] md:w-[28%] md:max-w-[296px] lg:w-[25%] lg:max-w-[376px] xl:max-w-[458px] 2xl:max-w-[500px] shrink-0">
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

      {/* Bottom Renaissance Crowd Frieze — Full Figure Height Anchored Flush to Bottom */}
      <div className="pointer-events-none select-none absolute inset-x-0 bottom-0 z-10 flex justify-center overflow-hidden">
        <img
          src="/assets/aistudio/image_348bcf08.png"
          alt="Renaissance gathering frieze across the lower edge"
          width={1448}
          height={561}
          decoding="async"
          fetchPriority="high"
          className="archival-ink-art block h-auto w-[160%] max-w-none sm:w-[120%] lg:w-full shrink-0 object-contain object-bottom opacity-72 translate-y-[2%] lg:translate-y-[5%]"
        />
      </div>
    </section>
  );
};
