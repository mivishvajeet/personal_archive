import React, { useState } from 'react';
import { ArrowUpRight, CodeXml, Sparkles } from 'lucide-react';

interface AtlasDossierSectionProps {
  techCount: number;
  visualsCount: number;
  onOpenTech: () => void;
  onOpenVisuals: () => void;
}

/**
 * Exact reference Selected Work composition:
 * Deep oxblood crimson (#570b0b) folder perched proportionally on the kneeling
 * classical figure's raised hands. Because the folder width, position, and fanned
 * cream paper cards are all percentage-scoped to the statue's aspect-[1024/682]
 * frame, proportions stay anatomically exact from 360px mobile to 4K monitors.
 */
export const AtlasDossierSection: React.FC<AtlasDossierSectionProps> = ({
  techCount,
  visualsCount,
  onOpenTech,
  onOpenVisuals,
}) => {
  const [folderOpen, setFolderOpen] = useState(false);

  return (
    <section
      id="work"
      aria-labelledby="work-heading"
      className="relative z-20 w-full overflow-x-clip bg-[var(--bg-canvas)] pt-20 pb-0 text-[var(--text-primary)] md:pt-28 scroll-mt-16"
    >
      {/* Centered Header — Exact Match to Reference */}
      <div className="mx-auto flex w-full max-w-5xl flex-col items-center px-5 md:px-12">
        <header className="w-full text-center">
          <div className="mb-5 flex items-center justify-center gap-2.5">
            <span className="h-2 w-2 rounded-full bg-[var(--accent)]" aria-hidden="true" />
            <span className="font-sans text-[11px] font-medium uppercase tracking-[0.1em] text-[var(--text-primary)]/60">
              Archive · Work
            </span>
          </div>

          <h2
            id="work-heading"
            className="font-sans text-[40px] font-medium leading-[1.02] tracking-[-0.035em] text-[var(--text-primary)] sm:text-[52px] lg:text-[62px]"
          >
            Selected{' '}
            <span className="font-serif-editorial italic font-normal tracking-[-0.015em] underline decoration-[var(--accent)]/60 decoration-[1.5px] underline-offset-[6px]">
              Work
            </span>
          </h2>

          <p className="mx-auto mt-4 max-w-md font-sans text-sm font-normal leading-relaxed text-[var(--text-primary)]/65 sm:text-[15px]">
            Open the dossier he holds to explore Tech and Creative / Visuals.
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 font-sans text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--text-primary)]/65">
            <button
              type="button"
              onClick={onOpenTech}
              className="group inline-flex items-center gap-1.5 transition-colors hover:text-[var(--accent)] cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--focus-ring)]"
            >
              <span className="text-[var(--accent)]/75 tabular-nums">01</span>
              <span className="underline decoration-[var(--text-primary)]/25 underline-offset-4 transition-colors group-hover:decoration-[var(--accent)]">
                Tech
              </span>
              <ArrowUpRight
                className="h-3 w-3 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
            </button>

            <button
              type="button"
              onClick={onOpenVisuals}
              className="group inline-flex items-center gap-1.5 transition-colors hover:text-[var(--accent)] cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--focus-ring)]"
            >
              <span className="text-[var(--accent)]/75 tabular-nums">02</span>
              <span className="underline decoration-[var(--text-primary)]/25 underline-offset-4 transition-colors group-hover:decoration-[var(--accent)]">
                Creative / Visuals
              </span>
              <ArrowUpRight
                className="h-3 w-3 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
            </button>
          </div>
        </header>
      </div>

      {/* Kneeling Classical Figure + Proportionally Locked Crimson Work Folder */}
      <div className="relative flex w-full justify-center px-3 sm:px-6 pt-[28%] sm:pt-[24%] md:pt-[210px] lg:pt-[230px] -mb-3 sm:-mb-6">
        <div
          className="relative w-full max-w-[340px] sm:max-w-[500px] md:max-w-[660px] lg:max-w-[780px] aspect-[1024/682]"
          onMouseEnter={() => setFolderOpen(true)}
          onMouseLeave={() => setFolderOpen(false)}
        >
          {/* Classical Kneeling Figure (/art/atlas-plinth.png — native 1024x682) */}
          <img
            src="/art/atlas-plinth.png"
            alt="Kneeling classical figure raising both hands to hold the work archive folder"
            width={1024}
            height={682}
            loading="lazy"
            decoding="async"
            className="archival-plinth-art pointer-events-none select-none absolute inset-0 z-0 h-full w-full object-contain opacity-95"
          />

          {/* Crimson Folder Locked Proportionally Above His Raised Palms (29% of statue width!) */}
          <div className="absolute left-[50.1%] bottom-[79%] z-10 w-[30%] -translate-x-1/2 aspect-[201.6/176.4] [perspective:900px]">
            {/* Ground Contact Shadow */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-[6%] -bottom-[5%] z-[1] h-[14%] rounded-full bg-[#181628]/25 blur-[6px]"
            />

            {/* Back Plate + Tab ("Work") — Exact Oxblood Crimson */}
            <button
              type="button"
              aria-expanded={folderOpen}
              aria-label={folderOpen ? 'Close work dossier folder' : 'Open work dossier folder'}
              onClick={() => setFolderOpen((prev) => !prev)}
              className="absolute inset-0 z-[4] cursor-pointer bg-transparent border-0 p-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--focus-ring)]"
            >
              <svg
                viewBox="0 0 201.6 176.4"
                className="h-full w-full drop-shadow-[0_10px_20px_rgba(24,18,16,0.22)]"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="atlasCrimsonBack" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--folder-inside-top)" />
                    <stop offset="100%" stopColor="var(--folder-inside-bottom)" />
                  </linearGradient>
                </defs>
                <path
                  d="M 0 28.8 Q 0 18 10.8 18 L 98.82 18 C 112.32 18 112.32 0 125.82 0 L 159.3 0 C 172.8 0 172.8 18 186.3 18 L 190.8 18 Q 201.6 18 201.6 28.8 L 201.6 165.6 Q 201.6 176.4 190.8 176.4 L 10.8 176.4 Q 0 176.4 0 165.6 Z"
                  fill="url(#atlasCrimsonBack)"
                />
              </svg>
              <span
                className="pointer-events-none absolute top-[1.5%] left-[57%] w-[28%] text-center font-sans font-semibold leading-none tracking-[-0.01em] text-[clamp(7px,1.05vw,11px)]"
                style={{ color: 'var(--folder-tab-ink)' }}
              >
                Work
              </span>
            </button>

            {/* Cream Paper Card 01 — Tech (Proportional to folder, fans smoothly left-up) */}
            <button
              type="button"
              onClick={onOpenTech}
              aria-label="Open Tech Archive"
              className="absolute left-1/2 bottom-[10%] z-[6] flex h-[82%] w-[56%] -translate-x-1/2 flex-col justify-between rounded-[6px] border border-[#211c17]/12 bg-[#f0eadd] p-[6%] text-left text-[#211c17] shadow-[0_12px_26px_-10px_rgba(33,28,23,0.34)] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer hover:z-[25] hover:border-[#570b0b]/45"
              style={{
                transform: folderOpen
                  ? 'translate(-72%, -58%) rotate(-12deg)'
                  : 'translate(-12%, -10%) rotate(-3.5deg)',
              }}
            >
              <div className="flex items-start justify-between gap-1">
                <span className="font-sans font-medium uppercase tracking-[0.12em] text-[#570b0b]/85 tabular-nums text-[clamp(6px,0.85vw,9.5px)]">
                  01
                </span>
                <span className="inline-flex h-[clamp(12px,1.8vw,20px)] w-[clamp(12px,1.8vw,20px)] items-center justify-center rounded-full border border-[#211c17]/20 text-[#570b0b] shrink-0">
                  <CodeXml className="h-[58%] w-[58%]" aria-hidden="true" />
                </span>
              </div>

              <div className="space-y-[3%]">
                <span className="block h-px w-full bg-[#211c17]/15" aria-hidden="true" />
                <span className="block font-serif-editorial italic leading-[1.05] text-[#211c17] text-[clamp(9px,1.5vw,16px)]">
                  Tech
                </span>
                <span className="hidden sm:block font-sans leading-[1.28] text-[#211c17]/65 text-[clamp(6.5px,0.85vw,9.5px)]">
                  {techCount} featured builds
                </span>
              </div>
            </button>

            {/* Cream Paper Card 02 — Visuals (Proportional to folder, fans smoothly right-up) */}
            <button
              type="button"
              onClick={onOpenVisuals}
              aria-label="Open Creative and Visuals Archive"
              className="absolute left-1/2 bottom-[10%] z-[7] flex h-[82%] w-[56%] -translate-x-1/2 flex-col justify-between rounded-[6px] border border-[#211c17]/12 bg-[#f5efe0] p-[6%] text-left text-[#211c17] shadow-[0_12px_26px_-10px_rgba(33,28,23,0.34)] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer hover:z-[25] hover:border-[#570b0b]/45"
              style={{
                transform: folderOpen
                  ? 'translate(72%, -62%) rotate(11deg)'
                  : 'translate(14%, -13%) rotate(4deg)',
              }}
            >
              <div className="flex items-start justify-between gap-1">
                <span className="font-sans font-medium uppercase tracking-[0.12em] text-[#570b0b]/85 tabular-nums text-[clamp(6px,0.85vw,9.5px)]">
                  02
                </span>
                <span className="inline-flex h-[clamp(12px,1.8vw,20px)] w-[clamp(12px,1.8vw,20px)] items-center justify-center rounded-full border border-[#211c17]/20 text-[#570b0b] shrink-0">
                  <Sparkles className="h-[58%] w-[58%]" aria-hidden="true" />
                </span>
              </div>

              <div className="space-y-[3%]">
                <span className="block h-px w-full bg-[#211c17]/15" aria-hidden="true" />
                <span className="block font-serif-editorial italic leading-[1.05] text-[#211c17] text-[clamp(9px,1.5vw,16px)]">
                  Visuals
                </span>
                <span className="hidden sm:block font-sans leading-[1.28] text-[#211c17]/65 text-[clamp(6.5px,0.85vw,9.5px)]">
                  {visualsCount} frames &amp; rooms
                </span>
              </div>
            </button>

            {/* Front Flap — Exact Deep Oxblood Crimson Gradient with Smooth 3D Hinge */}
            <button
              type="button"
              aria-hidden="true"
              tabIndex={-1}
              onClick={() => setFolderOpen((prev) => !prev)}
              className="pointer-events-auto absolute inset-x-0 bottom-0 z-[15] h-[63%] origin-bottom rounded-[clamp(6px,1vw,11px)] border border-white/10 shadow-[0_14px_28px_-14px_rgba(33,12,12,0.55),inset_0_1px_0_rgba(255,255,255,0.16)] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer flex items-end justify-center pb-[7%]"
              style={{
                background:
                  'linear-gradient(180deg, var(--folder-front-top), var(--folder-front-bottom))',
                transform: folderOpen ? 'rotateX(-34deg)' : 'rotateX(0deg)',
              }}
            >
              <span className="font-sans font-medium uppercase tracking-[0.2em] text-white/65 text-[clamp(5.5px,0.75vw,8.5px)]">
                {folderOpen ? 'Select ↑' : 'Open'}
              </span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
