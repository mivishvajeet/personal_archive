import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, CodeXml, Sparkles } from 'lucide-react';

interface AtlasDossierSectionProps {
  techCount: number;
  visualsCount: number;
  onOpenTech: () => void;
  onOpenVisuals: () => void;
}

/**
 * Spring physics tuned to feel like heavy archival paper inside an oxblood dossier:
 * - Opening: slight elastic overshoot with staggered flap → card 01 → card 02 choreography
 * - Closing: crisp settled tuck with reverse card 02 → card 01 → flap choreography
 */
const SPRING_OPEN_CARD = 'cubic-bezier(0.22, 1.38, 0.44, 1)';
const SPRING_CLOSE_CARD = 'cubic-bezier(0.32, 0.72, 0.24, 1)';
const SPRING_OPEN_FLAP = 'cubic-bezier(0.22, 1.28, 0.46, 1)';
const SPRING_CLOSE_FLAP = 'cubic-bezier(0.34, 0.78, 0.28, 1)';
const SPRING_HOVER = 'cubic-bezier(0.22, 1.32, 0.44, 1)';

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
  const [hoveredCard, setHoveredCard] = useState<'tech' | 'visuals' | null>(null);
  const closeTimerRef = useRef<number | null>(null);

  const clearCloseTimer = () => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const handleEnter = () => {
    clearCloseTimer();
    setFolderOpen(true);
  };

  const handleLeave = () => {
    clearCloseTimer();
    setHoveredCard(null);
    closeTimerRef.current = window.setTimeout(() => {
      setFolderOpen(false);
      closeTimerRef.current = null;
    }, 140);
  };

  useEffect(() => () => clearCloseTimer(), []);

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
            Open the dossier he holds to explore Tech and Off the Rack.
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
                Off the Rack
              </span>
              <ArrowUpRight
                className="h-3 w-3 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
            </button>
          </div>
        </header>
      </div>

      {/* Kneeling Classical Figure + Folder Gripped Between Foreground Fingers (matching reference) */}
      <div className="relative flex w-full justify-center px-0 sm:px-6 pt-[52%] sm:pt-[34%] md:pt-[225px] lg:pt-[255px] -mb-3 sm:-mb-6">
        <div
          className="relative w-[124%] min-w-[490px] sm:w-full sm:min-w-0 sm:max-w-[540px] md:max-w-[660px] lg:max-w-[780px] shrink-0 aspect-[1024/682]"
          onMouseEnter={handleEnter}
          onMouseLeave={handleLeave}
        >
          {/* Layer 0: Full Classical Kneeling Figure (/art/atlas-plinth.webp — 1024x682) */}
          <img
            src="/art/atlas-plinth.webp"
            alt="Kneeling classical figure raising both hands to hold the work archive folder"
            width={1024}
            height={682}
            loading="lazy"
            decoding="async"
            className="archival-plinth-art pointer-events-none select-none absolute inset-0 z-0 h-full w-full object-contain opacity-95"
          />

          {/* Layer 10: Deep Oxblood Crimson Folder Gripped Between Both Hands (exact 1.207 reference aspect) */}
          <div
            className="absolute left-[50.1%] bottom-[87.2%] z-10 w-[35.8%] -translate-x-1/2 aspect-[210/174] [perspective:950px] [transform-style:preserve-3d] will-change-transform motion-reduce:transition-none"
            style={{
              transform: folderOpen ? 'translateY(-1.8%)' : 'translateY(0%)',
              transitionProperty: 'transform',
              transitionDuration: folderOpen ? '500ms' : '360ms',
              transitionTimingFunction: folderOpen ? SPRING_OPEN_FLAP : SPRING_CLOSE_FLAP,
            }}
          >
            {/* Back Plate + Tab ("Work") — Exact Oxblood Crimson */}
            <button
              type="button"
              aria-expanded={folderOpen}
              aria-label={folderOpen ? 'Close work dossier folder' : 'Open work dossier folder'}
              onClick={() => setFolderOpen((prev) => !prev)}
              className="absolute inset-0 z-[4] cursor-pointer bg-transparent border-0 p-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--focus-ring)]"
            >
              <svg
                viewBox="0 0 210 174"
                className="h-full w-full transition-[filter] duration-500 ease-out"
                style={{
                  filter: folderOpen
                    ? 'drop-shadow(0 16px 26px rgba(24, 18, 16, 0.28))'
                    : 'drop-shadow(0 8px 18px rgba(24, 18, 16, 0.2))',
                }}
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="atlasCrimsonBack" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--folder-inside-top)" />
                    <stop offset="100%" stopColor="var(--folder-inside-bottom)" />
                  </linearGradient>
                </defs>
                <path
                  d="M 0 30 Q 0 18 12 18 L 106 18 C 120 18 120 0 134 0 L 166 0 C 180 0 180 18 194 18 L 198 18 Q 210 18 210 30 L 210 162 Q 210 174 198 174 L 12 174 Q 0 174 0 162 Z"
                  fill="url(#atlasCrimsonBack)"
                />
              </svg>
              <span
                className="pointer-events-none absolute top-[2.4%] left-[57%] w-[28.5%] text-center font-sans font-semibold leading-none tracking-[-0.01em] text-[clamp(8px,1.05vw,12px)]"
                style={{ color: 'var(--folder-tab-ink)' }}
              >
                Work
              </span>
            </button>

            {/* Cream Paper Card 02 — Off the Rack (Back-Left: peeks higher showing "02", fans smoothly left-up when open) */}
            <button
              type="button"
              onClick={onOpenVisuals}
              onMouseEnter={() => setHoveredCard('visuals')}
              onMouseLeave={() => setHoveredCard(null)}
              onFocus={() => {
                handleEnter();
                setHoveredCard('visuals');
              }}
              onBlur={() => setHoveredCard(null)}
              aria-label="Open Off the Rack archive"
              className={`absolute left-1/2 bottom-[13%] flex h-[71%] w-[54%] flex-col justify-between rounded-[clamp(5px,0.65vw,8px)] border bg-[#f5f1e6] p-[6%] text-left text-[#211c17] cursor-pointer will-change-transform motion-reduce:transition-none ${
                hoveredCard === 'visuals'
                  ? 'z-[14] border-[#570b0b]/45'
                  : 'z-[6] border-[#211c17]/10'
              }`}
              style={{
                transformOrigin: '65% 90%',
                transform: folderOpen
                  ? hoveredCard === 'visuals'
                    ? 'translate(-95%, -64%) rotate(-5deg) scale(1.05)'
                    : 'translate(-91%, -54%) rotate(-8deg) scale(1)'
                  : 'translate(-85%, 0%) rotate(-3deg) scale(1)',
                boxShadow:
                  hoveredCard === 'visuals'
                    ? '0 22px 36px -12px rgba(33, 28, 23, 0.38)'
                    : folderOpen
                      ? '0 14px 26px -10px rgba(33, 28, 23, 0.3)'
                      : '0 4px 12px -8px rgba(33, 28, 23, 0.24)',
                transitionProperty: 'transform, box-shadow, border-color',
                transitionDuration:
                  hoveredCard === 'visuals' ? '340ms' : folderOpen ? '580ms' : '320ms',
                transitionDelay:
                  hoveredCard === 'visuals' ? '0ms' : folderOpen ? '55ms' : '35ms',
                transitionTimingFunction:
                  hoveredCard === 'visuals'
                    ? SPRING_HOVER
                    : folderOpen
                      ? SPRING_OPEN_CARD
                      : SPRING_CLOSE_CARD,
              }}
            >
              <div className="flex items-center justify-between gap-1">
                <span className="font-mono-code font-medium tracking-[0.06em] text-[#211c17]/80 tabular-nums text-[clamp(7px,0.85vw,10.5px)]">
                  02
                </span>
                <Sparkles
                  className={`h-[clamp(9px,1.05vw,12px)] w-[clamp(9px,1.05vw,12px)] text-[#570b0b]/65 shrink-0 transition-opacity duration-200 ${
                    folderOpen ? 'opacity-100' : 'opacity-0'
                  }`}
                  strokeWidth={1.65}
                  aria-hidden="true"
                />
              </div>

              <div className="space-y-[3%]">
                <span className="block h-px w-full bg-[#211c17]/14" aria-hidden="true" />
                <span className="block font-serif-editorial italic leading-[1.05] text-[#211c17] text-[clamp(9px,1.3vw,15px)]">
                  Off the Rack
                </span>
                <span className="hidden sm:block font-sans leading-[1.2] text-[#211c17]/60 text-[clamp(6.5px,0.75vw,9px)]">
                  {visualsCount} frames &amp; rooms
                </span>
              </div>
            </button>

            {/* Cream Paper Card 01 — Tech (Front-Right: peeks showing "01" + "</>", fans smoothly right-up when open) */}
            <button
              type="button"
              onClick={onOpenTech}
              onMouseEnter={() => setHoveredCard('tech')}
              onMouseLeave={() => setHoveredCard(null)}
              onFocus={() => {
                handleEnter();
                setHoveredCard('tech');
              }}
              onBlur={() => setHoveredCard(null)}
              aria-label="Open Tech Archive"
              className={`absolute left-1/2 bottom-[11%] flex h-[68%] w-[54%] flex-col justify-between rounded-[clamp(5px,0.65vw,8px)] border bg-[#f1ede0] p-[6%] text-left text-[#211c17] cursor-pointer will-change-transform motion-reduce:transition-none ${
                hoveredCard === 'tech'
                  ? 'z-[14] border-[#570b0b]/45'
                  : 'z-[7] border-[#211c17]/10'
              }`}
              style={{
                transformOrigin: '35% 90%',
                transform: folderOpen
                  ? hoveredCard === 'tech'
                    ? 'translate(-5%, -60%) rotate(4.5deg) scale(1.05)'
                    : 'translate(-9%, -50%) rotate(7deg) scale(1)'
                  : 'translate(-15%, 0%) rotate(2.2deg) scale(1)',
                boxShadow:
                  hoveredCard === 'tech'
                    ? '0 22px 36px -12px rgba(33, 28, 23, 0.38)'
                    : folderOpen
                      ? '0 14px 26px -10px rgba(33, 28, 23, 0.3)'
                      : '0 4px 12px -8px rgba(33, 28, 23, 0.24)',
                transitionProperty: 'transform, box-shadow, border-color',
                transitionDuration:
                  hoveredCard === 'tech' ? '340ms' : folderOpen ? '620ms' : '290ms',
                transitionDelay:
                  hoveredCard === 'tech' ? '0ms' : folderOpen ? '105ms' : '0ms',
                transitionTimingFunction:
                  hoveredCard === 'tech'
                    ? SPRING_HOVER
                    : folderOpen
                      ? SPRING_OPEN_CARD
                      : SPRING_CLOSE_CARD,
              }}
            >
              <div className="flex items-center justify-between gap-1">
                <span className="font-mono-code font-medium tracking-[0.06em] text-[#211c17]/80 tabular-nums text-[clamp(7px,0.85vw,10.5px)]">
                  01
                </span>
                <CodeXml
                  className="h-[clamp(9px,1.15vw,13px)] w-[clamp(9px,1.15vw,13px)] text-[#211c17]/70 shrink-0"
                  strokeWidth={1.65}
                  aria-hidden="true"
                />
              </div>

              <div className="space-y-[3%]">
                <span className="block h-px w-full bg-[#211c17]/14" aria-hidden="true" />
                <span className="block font-serif-editorial italic leading-[1.05] text-[#211c17] text-[clamp(9.5px,1.45vw,16px)]">
                  Tech
                </span>
                <span className="hidden sm:block font-sans leading-[1.2] text-[#211c17]/60 text-[clamp(6.5px,0.75vw,9px)]">
                  {techCount} featured builds
                </span>
              </div>
            </button>

            {/* Front Flap — Clean Deep Oxblood Crimson Pocket (exact 63.8% reference height, zero clutter text) */}
            <button
              type="button"
              aria-hidden="true"
              tabIndex={-1}
              onClick={() => setFolderOpen((prev) => !prev)}
              className="pointer-events-auto absolute inset-x-0 bottom-0 z-[15] h-[63.8%] origin-bottom rounded-[clamp(7px,1vw,12px)] border border-white/8 cursor-pointer will-change-transform motion-reduce:transition-none"
              style={{
                background:
                  'linear-gradient(180deg, var(--folder-front-top), var(--folder-front-bottom))',
                transform: folderOpen ? 'rotateX(-38deg)' : 'rotateX(0deg)',
                boxShadow: folderOpen
                  ? '0 20px 34px -12px rgba(24, 10, 10, 0.56), inset 0 1px 0 rgba(255, 255, 255, 0.18)'
                  : '0 12px 24px -12px rgba(33, 12, 12, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.14)',
                transitionProperty: 'transform, box-shadow',
                transitionDuration: folderOpen ? '500ms' : '360ms',
                transitionDelay: folderOpen ? '0ms' : '75ms',
                transitionTimingFunction: folderOpen ? SPRING_OPEN_FLAP : SPRING_CLOSE_FLAP,
              }}
            />
          </div>

          {/* Layer 20: Foreground Sculpted Hands & Gripping Fingers Overlay (/art/atlas-hands-front.webp) */}
          <img
            src="/art/atlas-hands-front.webp"
            alt=""
            width={1024}
            height={682}
            loading="lazy"
            decoding="async"
            aria-hidden="true"
            className="archival-plinth-art pointer-events-none select-none absolute inset-0 z-[20] h-full w-full object-contain opacity-95"
          />
        </div>
      </div>
    </section>
  );
};
