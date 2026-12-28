import React, { useState } from 'react';
import { ArrowUpRight, CodeXml, Sparkles } from 'lucide-react';

interface AtlasDossierSectionProps {
  techCount: number;
  visualsCount: number;
  onOpenTech: () => void;
  onOpenVisuals: () => void;
}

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
            className="font-sans text-[42px] font-medium leading-[1.02] tracking-[-0.035em] text-[var(--text-primary)] sm:text-[52px] lg:text-[62px]"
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

      {/* Kneeling Classical Atlas Figure Holding the Interactive Cream Work Folder */}
      <div className="relative flex w-full justify-center pt-[165px] sm:pt-[196px] md:pt-[228px] -mb-4 sm:-mb-7">
        <div
          className="relative shrink-0 w-[min(92vw,580px)] md:w-[min(86vw,780px)] aspect-[1024/682]"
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

          {/* Tactile Cream Folder Perched Directly Above His Raised Hands */}
          <div
            className="absolute left-1/2 z-10 -translate-x-1/2"
            style={{ top: 'clamp(-178px, -21vw, -124px)' }}
          >
            <div className="relative h-[168px] w-[198px] sm:h-[188px] sm:w-[222px] [perspective:900px]">
              {/* Folder Back Plate with Tab ("Work") */}
              <button
                type="button"
                aria-expanded={folderOpen}
                aria-label={folderOpen ? 'Close work dossier folder' : 'Open work dossier folder'}
                onClick={() => setFolderOpen((prev) => !prev)}
                className="absolute inset-0 cursor-pointer bg-transparent border-0 p-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--focus-ring)]"
              >
                <svg
                  viewBox="0 0 222 188"
                  className="h-full w-full drop-shadow-[0_14px_24px_rgba(33,28,23,0.18)]"
                  aria-hidden="true"
                >
                  <defs>
                    <linearGradient id="atlasFolderBack" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--folder-inside-top)" />
                      <stop offset="100%" stopColor="var(--folder-inside-bottom)" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M 0 30 Q 0 19 11 19 L 112 19 C 126 19 126 1 140 1 L 178 1 C 192 1 192 19 206 19 L 211 19 Q 222 19 222 30 L 222 176 Q 222 187 211 187 L 11 187 Q 0 187 0 176 Z"
                    fill="url(#atlasFolderBack)"
                    stroke="rgba(33,28,23,0.18)"
                    strokeWidth="1"
                  />
                </svg>
                <span
                  className="pointer-events-none absolute top-[3px] left-[126px] sm:left-[138px] w-[58px] text-center font-sans text-[10px] font-semibold tracking-[0.01em]"
                  style={{ color: 'var(--folder-tab-ink)' }}
                >
                  Work
                </span>
              </button>

              {/* Paper Card 01 — Tech Archive (Fans Out Left) */}
              <button
                type="button"
                onClick={onOpenTech}
                aria-label="Open Tech Archive"
                className="absolute left-1/2 bottom-[22px] z-[6] flex h-[156px] w-[124px] sm:h-[172px] sm:w-[138px] -translate-x-1/2 flex-col justify-between rounded-[7px] border border-[#211c17]/15 bg-[#f0eadd] p-3 text-left text-[#211c17] shadow-[0_10px_24px_-10px_rgba(33,28,23,0.34)] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer hover:z-[25] hover:border-[#570b0b]/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#570b0b]"
                style={{
                  transform: folderOpen
                    ? 'translate(-78px, -74px) rotate(-11deg)'
                    : 'translate(-20px, -16px) rotate(-4deg)',
                }}
              >
                <div className="flex items-start justify-between">
                  <span className="font-sans text-[9px] font-medium uppercase tracking-[0.14em] text-[#570b0b]/85 tabular-nums">
                    01
                  </span>
                  <span className="inline-flex h-5 w-5 items-center justify-center rounded-full border border-[#211c17]/20 text-[#570b0b]">
                    <CodeXml className="h-2.5 w-2.5" aria-hidden="true" />
                  </span>
                </div>

                <div className="space-y-1.5">
                  <span className="block h-px w-full bg-[#211c17]/15" aria-hidden="true" />
                  <span className="block font-serif-editorial italic text-[20px] leading-[1.05] text-[#211c17]">
                    Tech
                  </span>
                  <span className="block font-sans text-[10px] leading-[1.35] text-[#211c17]/65">
                    {techCount} atlases, data pipelines &amp; engineering builds
                  </span>
                </div>
              </button>

              {/* Paper Card 02 — Creative / Visuals (Fans Out Right) */}
              <button
                type="button"
                onClick={onOpenVisuals}
                aria-label="Open Creative and Visuals Archive"
                className="absolute left-1/2 bottom-[22px] z-[7] flex h-[156px] w-[124px] sm:h-[172px] sm:w-[138px] -translate-x-1/2 flex-col justify-between rounded-[7px] border border-[#211c17]/15 bg-[#f5efe0] p-3 text-left text-[#211c17] shadow-[0_10px_24px_-10px_rgba(33,28,23,0.34)] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer hover:z-[25] hover:border-[#570b0b]/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#570b0b]"
                style={{
                  transform: folderOpen
                    ? 'translate(78px, -78px) rotate(10deg)'
                    : 'translate(22px, -22px) rotate(4.5deg)',
                }}
              >
                <div className="flex items-start justify-between">
                  <span className="font-sans text-[9px] font-medium uppercase tracking-[0.14em] text-[#570b0b]/85 tabular-nums">
                    02
                  </span>
                  <span className="inline-flex h-5 w-5 items-center justify-center rounded-full border border-[#211c17]/20 text-[#570b0b]">
                    <Sparkles className="h-2.5 w-2.5" aria-hidden="true" />
                  </span>
                </div>

                <div className="space-y-1.5">
                  <span className="block h-px w-full bg-[#211c17]/15" aria-hidden="true" />
                  <span className="block font-serif-editorial italic text-[19px] leading-[1.05] text-[#211c17]">
                    Visuals
                  </span>
                  <span className="block font-sans text-[10px] leading-[1.35] text-[#211c17]/65">
                    {visualsCount} frames, cinema, vinyl &amp; essays
                  </span>
                </div>
              </button>

              {/* Folder Front Cover Flap — Tilts Open on Hover / Tap */}
              <button
                type="button"
                aria-hidden="true"
                tabIndex={-1}
                onClick={() => setFolderOpen((prev) => !prev)}
                className="pointer-events-auto absolute inset-x-0 bottom-0 z-[15] h-[142px] sm:h-[158px] origin-bottom rounded-[11px] border border-[#211c17]/18 shadow-[0_18px_36px_-18px_rgba(33,28,23,0.42)] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer flex flex-col items-center justify-between py-4 px-4"
                style={{
                  background: 'linear-gradient(180deg, var(--folder-front-top), var(--folder-front-bottom))',
                  transform: folderOpen ? 'rotateX(-28deg) scaleY(0.94)' : 'rotateX(0deg)',
                }}
              >
                <span className="w-full flex items-center justify-between font-sans text-[8.5px] uppercase tracking-[0.2em] text-[var(--text-primary)]/45">
                  <span>Index</span>
                  <span>01 · 02</span>
                </span>

                <span className="font-serif-editorial italic text-[26px] sm:text-[30px] leading-none text-[var(--text-primary)]/85">
                  Archive
                </span>

                <span className="font-sans text-[9px] font-medium uppercase tracking-[0.18em] text-[var(--accent)]/85">
                  {folderOpen ? 'Pick a dossier ↑' : 'Hover or tap to open'}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
