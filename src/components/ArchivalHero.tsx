import React from 'react';

interface ArchivalHeroProps {
  name: string;
}

export const ArchivalHero: React.FC<ArchivalHeroProps> = ({ name }) => {
  return (
    <section
      id="top"
      aria-label="Introduction"
      className="relative z-20 min-h-[100svh] w-full overflow-x-clip bg-[var(--bg-canvas)] text-[var(--text-primary)]"
    >
      {/* Centered Identity — Exact Reference Placement & Hover Chevrons */}
      <div
        id="home"
        className="archival-fade-up absolute left-1/2 top-[26%] z-10 w-full -translate-x-1/2 px-4 text-center md:top-[24%]"
      >
        <p className="mb-2 text-[16px] font-medium text-[var(--text-primary)]/70 md:text-[18px]">
          Hi, I&rsquo;m
        </p>

        <div className="group inline-flex items-center justify-center gap-3 md:gap-5">
          <span
            aria-hidden="true"
            className="font-serif-editorial text-2xl transition-transform duration-300 ease-out group-hover:-translate-x-1.5 md:text-4xl motion-reduce:transition-none text-[var(--text-primary)]/85"
          >
            &lt;
          </span>
          <h1 className="font-serif-editorial text-[46px] sm:text-[62px] italic font-normal leading-tight tracking-[-0.02em] underline decoration-[1px] underline-offset-[5px] md:text-[clamp(56px,6.2vw,94px)] md:underline-offset-8 text-[var(--text-primary)] whitespace-nowrap">
            {name}
          </h1>
          <span
            aria-hidden="true"
            className="font-serif-editorial text-2xl transition-transform duration-300 ease-out group-hover:translate-x-1.5 md:text-4xl motion-reduce:transition-none text-[var(--text-primary)]/85"
          >
            &gt;
          </span>
        </div>
      </div>

      {/* Left Gliding Hand — User-Provided Asset */}
      <div className="archival-hand-left pointer-events-none select-none absolute left-[-5%] top-[50%] z-20 w-[48%] md:left-[-3%] md:top-[31%] md:w-[min(32vw,48svh)]">
        <img
          src="/assets/aistudio/image_ddc5347f.png"
          alt="Reaching classical hand from the left"
          width={504}
          height={259}
          decoding="async"
          className="archival-hands-art h-auto w-full object-contain"
        />
      </div>

      {/* Right Gliding Hand — User-Provided Asset */}
      <div className="archival-hand-right pointer-events-none select-none absolute right-[-5%] top-[50%] z-20 w-[48%] md:right-[-3%] md:top-[31%] md:w-[min(32vw,48svh)]">
        <img
          src="/assets/aistudio/image_076ee3c2.png"
          alt="Reaching classical hand from the right"
          width={528}
          height={259}
          decoding="async"
          className="archival-hands-art h-auto w-full object-contain"
        />
      </div>

      {/* Bottom Renaissance Crowd Frieze — User-Provided Asset */}
      <img
        src="/assets/aistudio/image_348bcf08.png"
        alt="Renaissance gathering frieze across the lower edge"
        width={1448}
        height={561}
        decoding="async"
        fetchPriority="high"
        className="archival-ink-art pointer-events-none select-none absolute bottom-0 left-1/2 z-10 h-auto w-[195%] max-w-none -translate-x-1/2 translate-y-[6%] opacity-70 md:w-full md:translate-y-[8%]"
      />
    </section>
  );
};
