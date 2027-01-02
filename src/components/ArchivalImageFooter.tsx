import React from 'react';
import { ArrowUp } from 'lucide-react';
import { handleSmoothImgLoad, smoothImgRef } from '../utils/imagePreload';

export interface ArchivalFooterNavLink {
  label: string;
  onClick: () => void;
}

interface ArchivalImageFooterProps {
  imageSrc: string;
  imageSrcSet?: string;
  imageSizes?: string;
  imageAlt: string;
  imageWidth: number;
  imageHeight: number;
  objectPosition?: string;
  /** Height of the full-bleed artwork stage above the ivory footer bar. */
  stageHeightClass?: string;
  /** Optional class applied to the background <img> for theme-specific color grading. */
  imageClassName?: string;
  /** Optional quiet line positioned left-of-nav or centered above the bar. */
  tagline?: string;
  name?: string;
  location?: string;
  navItems: ArchivalFooterNavLink[];
}

export const ArchivalImageFooter: React.FC<ArchivalImageFooterProps> = ({
  imageSrc,
  imageSrcSet,
  imageSizes,
  imageAlt,
  imageWidth,
  imageHeight,
  objectPosition = '50% 50%',
  stageHeightClass = 'h-[clamp(155px,21vw,280px)]',
  imageClassName = '',
  tagline,
  name = 'Vishvajeet Dhawale',
  location = 'Nanded, IN',
  navItems,
}) => {
  return (
    <footer className="relative z-0 -mt-10 sm:-mt-16 md:-mt-20 w-full overflow-hidden bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {/* Full-bleed edge-to-edge closing painting merged seamlessly behind the footer bar */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none absolute inset-0 z-[1] w-full overflow-hidden"
      >
        <img
          ref={smoothImgRef}
          onLoad={handleSmoothImgLoad}
          src={imageSrc}
          srcSet={imageSrcSet}
          sizes={imageSizes}
          alt={imageAlt}
          width={imageWidth}
          height={imageHeight}
          loading="lazy"
          decoding="async"
          style={{ objectPosition }}
          className={`img-smooth block h-full w-full object-cover ${imageClassName}`}
        />
      </div>

      {/* Silky top dissolve from page canvas into the painting — allows above content to overlap cleanly */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-[3] h-[48%] bg-gradient-to-b from-[var(--bg-canvas)] via-[var(--bg-canvas)]/58 to-transparent"
      />

      {/* Compact painting breathing room above the bottom bar */}
      <div aria-hidden="true" className={`relative z-[4] w-full ${stageHeightClass}`} />

      {/* Balanced bottom gradient scrim for crisp ivory colophon legibility */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[5] h-20 sm:h-24 bg-gradient-to-t from-[#1a1612]/90 via-[#1a1612]/42 to-transparent"
      />

      {/* Ivory Footer Bar overlaid directly over the lower edge of the painting */}
      <div className="relative z-10 border-t border-[#f5efe0]/14 px-5 py-3.5 sm:py-4 text-[#f5efe0] md:px-10">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-sans text-[10.5px] font-medium uppercase tracking-[0.16em] text-[#f5efe0]/86 tabular-nums">
            <span>&copy; {name}</span>
            <span aria-hidden="true" className="text-[#f5efe0]/38">·</span>
            <span>{location}</span>
            {tagline && (
              <>
                <span aria-hidden="true" className="hidden md:inline text-[#f5efe0]/38">·</span>
                <span className="hidden md:inline normal-case tracking-[0.03em] text-[#f5efe0]/74">
                  {tagline}
                </span>
              </>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-5 sm:justify-end">
            <nav
              aria-label="Footer navigation"
              className="flex items-center gap-5 font-serif-editorial text-[16px] text-[#f5efe0]/92"
            >
              {navItems.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={item.onClick}
                  className="inline-flex min-h-[44px] sm:min-h-0 items-center transition-opacity hover:opacity-65 cursor-pointer"
                >
                  {item.label}
                </button>
              ))}
            </nav>

            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              aria-label="Back to top"
              className="group inline-flex min-h-[40px] sm:min-h-0 items-center gap-1.5 rounded-full border border-[#f5efe0]/32 bg-[#1a1612]/58 px-3.5 py-2 sm:px-3 sm:py-1 font-sans text-[10px] font-medium uppercase tracking-[0.16em] text-[#f5efe0] transition-colors duration-200 hover:border-[#f5efe0]/78 hover:bg-[#1a1612]/80 active:scale-95 cursor-pointer"
            >
              <span>Top</span>
              <ArrowUp
                className="h-3 w-3 transition-transform duration-200 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
